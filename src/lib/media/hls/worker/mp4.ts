import { MPEG_TS_TIMESCALE, type AudioConfig, type AvcConfig } from './mpeg-ts';

export type MuxSample = {
	data: Uint8Array;
	dts: number;
	duration: number;
	key: boolean;
	pts: number;
};

export type TrackSize = { height: number; width: number };

const TRACK_ID = { video: 1, audio: 2 } as const;

// #region bytes

type Part = Uint8Array | number[];

// `>>>` wraps negatives to two's complement and keeps values up to 2^32 unsigned.
const u16 = (value: number) => [(value >>> 8) & 255, value & 255];
const u32 = (value: number) => [value >>> 24, (value >>> 16) & 255, (value >>> 8) & 255, value & 255];
const u64 = (value: number) => [...u32(value / 2 ** 32), ...u32(value)];
const zeros = (length: number) => new Uint8Array(length);
const ascii = (text: string) => Array.from(text, (char) => char.charCodeAt(0));

const concat = (parts: Part[]) => {
	const result = new Uint8Array(parts.reduce((length, part) => length + part.length, 0));
	let offset = 0;

	for (const part of parts) {
		result.set(part, offset);
		offset += part.length;
	}

	return result;
};

// box types are encoded on every fragment; keep their bytes.
const typeCodes = new Map<string, number[]>();

const box = (type: string, ...parts: Part[]) => {
	let code = typeCodes.get(type);
	if (!code) {
		code = ascii(type);
		typeCodes.set(type, code);
	}

	const result = concat([zeros(4), code, ...parts]);

	result.set(u32(result.length));
	return result;
};

const fullBox = (type: string, version: number, flags: number, ...parts: Part[]) => {
	return box(type, [version, ...u32(flags).slice(1)], ...parts);
};

const MATRIX = [0x00010000, 0, 0, 0, 0x00010000, 0, 0, 0, 0x40000000].flatMap(u32);

// #endregion

// #region initialization segment

const videoSampleEntry = ({ width, height }: TrackSize, { sps, pps }: AvcConfig) => {
	return box(
		'avc1',
		zeros(6),
		u16(1),
		zeros(16),
		u16(width),
		u16(height),
		u32(0x00480000),
		u32(0x00480000),
		zeros(4),
		u16(1),
		zeros(32),
		u16(0x18),
		u16(0xffff),
		// one SPS and one PPS, 4-byte NAL unit lengths
		box('avcC', [1, sps[1]!, sps[2]!, sps[3]!, 0xff, 0xe1], u16(sps.length), sps, [1], u16(pps.length), pps),
	);
};

const audioSampleEntry = ({ channels, objectType, rateIndex, sampleRate }: AudioConfig) => {
	return box(
		'mp4a',
		zeros(6),
		u16(1),
		zeros(8),
		u16(channels),
		u16(16),
		zeros(4),
		u32(sampleRate * 2 ** 16),
		fullBox(
			'esds',
			0,
			0,
			// ES_Descriptor, then DecoderConfigDescriptor for AAC audio with zeroed buffer size and bitrates
			[0x03, 0x19, 0, 1, 0, 0x04, 0x11, 0x40, 0x15],
			zeros(11),
			// DecoderSpecificInfo holding the AudioSpecificConfig, then SLConfigDescriptor
			[0x05, 0x02, (objectType << 3) | (rateIndex >>> 1), ((rateIndex & 1) << 7) | (channels << 3)],
			[0x06, 0x01, 0x02],
		),
	);
};

const track = (
	options:
		| { type: 'audio'; timescale: number; entry: Uint8Array }
		| { type: 'video'; size: TrackSize; timescale: number; entry: Uint8Array },
) => {
	const video = options.type === 'video';
	// audio tracks use volume; video tracks use dimensions.
	const { width, height } = video ? options.size : { width: 0, height: 0 };

	return box(
		'trak',
		fullBox(
			'tkhd',
			0,
			7,
			zeros(8),
			u32(TRACK_ID[options.type]),
			zeros(20),
			u16(video ? 0 : 0x100),
			zeros(2),
			MATRIX,
			u32(width * 2 ** 16),
			u32(height * 2 ** 16),
		),
		box(
			'mdia',
			fullBox('mdhd', 0, 0, zeros(8), u32(options.timescale), zeros(4), u16(0x55c4), zeros(2)),
			fullBox(
				'hdlr',
				0,
				0,
				zeros(4),
				ascii(video ? 'vide' : 'soun'),
				zeros(12),
				ascii(video ? 'VideoHandler\0' : 'SoundHandler\0'),
			),
			box(
				'minf',
				video ? fullBox('vmhd', 0, 1, zeros(8)) : fullBox('smhd', 0, 0, zeros(4)),
				box('dinf', fullBox('dref', 0, 0, u32(1), fullBox('url ', 0, 1))),
				box(
					'stbl',
					fullBox('stsd', 0, 0, u32(1), options.entry),
					fullBox('stts', 0, 0, zeros(4)),
					fullBox('stsc', 0, 0, zeros(4)),
					fullBox('stsz', 0, 0, zeros(8)),
					fullBox('stco', 0, 0, zeros(4)),
				),
			),
		),
	);
};

const trackExtends = (id: number) => fullBox('trex', 0, 0, u32(id), u32(1), zeros(12));

/**
 * creates an MP4 initialization segment.
 *
 * @param size video dimensions
 * @param avc AVC configuration
 * @param audio optional AAC configuration
 * @returns initialization bytes
 */
export const createMp4InitSegment = (size: TrackSize, avc: AvcConfig, audio: AudioConfig | undefined) => {
	return concat([
		box('ftyp', ascii('isom'), u32(0x200), ['isom', 'iso6', 'mp41', 'avc1'].flatMap(ascii)),
		box(
			'moov',
			fullBox(
				'mvhd',
				0,
				0,
				zeros(8),
				u32(1000),
				zeros(4),
				u32(0x00010000),
				u16(0x100),
				zeros(10),
				MATRIX,
				zeros(24),
				// next track ID
				u32(audio ? TRACK_ID.audio + 1 : TRACK_ID.video + 1),
			),
			track({ type: 'video', size, timescale: MPEG_TS_TIMESCALE, entry: videoSampleEntry(size, avc) }),
			audio ? track({ type: 'audio', timescale: audio.sampleRate, entry: audioSampleEntry(audio) }) : [],
			box('mvex', trackExtends(TRACK_ID.video), audio ? trackExtends(TRACK_ID.audio) : []),
		),
	]);
};

// #endregion

// #region media segment

// byte position of `trun`'s data_offset within `traf`: traf header, tfhd, tfdt, then trun's header,
// version/flags and sample count.
const DATA_OFFSET_AT = 8 + 16 + 20 + 8 + 4 + 4;

const payloadLength = (samples: MuxSample[]) =>
	samples.reduce((total, sample) => total + sample.data.length, 0);

// data_offset is left zero for the caller to patch at DATA_OFFSET_AT.
const trackFragment = (type: 'audio' | 'video', samples: MuxSample[]) => {
	const video = type === 'video';
	const stride = video ? 16 : 8;
	const rows = new Uint8Array(samples.length * stride);
	const view = new DataView(rows.buffer);

	for (const [index, sample] of samples.entries()) {
		const at = index * stride;

		view.setUint32(at, sample.duration);
		view.setUint32(at + 4, sample.data.length);
		if (video) {
			view.setUint32(at + 8, sample.key ? 0x02000000 : 0x01010000);
			view.setInt32(at + 12, sample.pts - sample.dts);
		}
	}

	return box(
		'traf',
		// default-base-is-moof
		fullBox('tfhd', 0, 0x020000, u32(TRACK_ID[type])),
		fullBox('tfdt', 1, 0, u64(samples[0]!.dts)),
		fullBox(
			'trun',
			// version 1 permits negative composition offsets.
			video ? 1 : 0,
			0x000001 | 0x000100 | 0x000200 | (video ? 0x000400 | 0x000800 : 0),
			u32(samples.length),
			zeros(4),
			rows,
		),
	);
};

/**
 * creates a fragmented MP4 media segment.
 *
 * @param sequence fragment sequence
 * @param video video samples
 * @param audio audio samples
 * @returns media segment bytes
 */
export const createMp4MediaSegment = (sequence: number, video: MuxSample[], audio: MuxSample[]) => {
	const videoLength = payloadLength(video);
	const mdatLength = 8 + videoLength + payloadLength(audio);

	const mfhd = fullBox('mfhd', 0, 0, u32(sequence));
	const videoFragment = trackFragment('video', video);
	const audioFragment = audio.length > 0 ? trackFragment('audio', audio) : undefined;
	const moof = box('moof', mfhd, videoFragment, audioFragment ?? []);

	// data offsets count from the start of `moof` to each track's payload in `mdat`.
	const view = new DataView(moof.buffer);
	const videoAt = 8 + mfhd.length;

	view.setUint32(videoAt + DATA_OFFSET_AT, moof.length + 8);
	if (audioFragment) {
		view.setUint32(videoAt + videoFragment.length + DATA_OFFSET_AT, moof.length + 8 + videoLength);
	}

	// `mdat` is written in place rather than with `box()` so sample data is copied only once.
	return concat([
		moof,
		u32(mdatLength),
		ascii('mdat'),
		...video.map((sample) => sample.data),
		...audio.map((sample) => sample.data),
	]);
};

// #endregion
