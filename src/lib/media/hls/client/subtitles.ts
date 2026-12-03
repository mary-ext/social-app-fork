import type { SubtitleRenditionInfo } from '../shared/protocol';

export type SubtitleTrack = {
	id: string;
	label: string;
	language: string;
};

type ManagedSubtitleTrack = SubtitleTrack & { element: HTMLTrackElement };

const placeCues = (track: TextTrack, line: number | undefined) => {
	if (line === undefined) {
		return;
	}

	for (const cue of track.cues ?? []) {
		if (cue instanceof VTTCue) {
			cue.snapToLines = false;
			cue.line = line;
		}
	}

	// force the browser to lay out the active cue again.
	if (track.mode === 'showing') {
		track.mode = 'hidden';
		track.mode = 'showing';
	}
};

/**
 * manages subtitle tracks on a video.
 *
 * @param video target video
 * @param request resolves the WebVTT source of a track ID, or cancels resolving with `null`
 * @returns subtitle controls
 */
export const createSubtitleController = (video: HTMLVideoElement, request: (id: string | null) => void) => {
	let tracks: ManagedSubtitleTrack[] = [];
	let selected: string | null = null;
	let cueLine: number | undefined;
	let onTracks: ((tracks: SubtitleTrack[]) => void) | undefined;

	const findTrack = (id: string | null) => tracks.find((track) => track.id === id);

	// disabled tracks expose no cues, so the line is applied to the selected track whenever it shows.
	const placeSelected = () => {
		const target = findTrack(selected);
		if (target) {
			placeCues(target.element.track, cueLine);
		}
	};

	const show = () => {
		for (const { id, element } of tracks) {
			// disabled tracks don't fetch their source.
			element.track.mode = id === selected ? 'showing' : 'disabled';
		}
		placeSelected();
	};

	const removeTracks = () => {
		for (const { element } of tracks) {
			element.remove();
		}
		tracks = [];
	};

	const requestSource = () => {
		const target = findTrack(selected);
		if (!target?.element.src) {
			request(target?.id ?? null);
		}
	};

	return {
		/**
		 * replaces the available tracks and reloads the selection.
		 *
		 * @param renditions renditions announced by the worker
		 */
		announce(renditions: SubtitleRenditionInfo[]) {
			if (renditions.length === 0 && tracks.length === 0) {
				return;
			}

			removeTracks();
			tracks = renditions.map(({ id, label, language }) => {
				const element = document.createElement('track');

				element.kind = 'subtitles';
				element.label = label;
				element.srclang = language;
				element.addEventListener('load', () => placeCues(element.track, cueLine));
				video.append(element);

				return { id, label, language, element };
			});
			show();
			onTracks?.(tracks);

			if (selected !== null) {
				requestSource();
			}
		},
		/**
		 * sets the WebVTT source of a track.
		 *
		 * @param id track ID; unknown IDs and tracks that already have a source are ignored
		 * @param url WebVTT file URL
		 */
		setSource(id: string, url: string) {
			const target = findTrack(id);
			if (target && !target.element.src) {
				target.element.src = url;
			}
		},
		/**
		 * selects a track and requests its source.
		 *
		 * @param id track ID, or `null` to hide subtitles
		 */
		select(id: string | null) {
			if (id === selected) {
				return;
			}

			selected = id;
			show();
			requestSource();
		},
		/**
		 * sets the vertical position of all cues.
		 *
		 * @param line position as a percentage of the video height
		 */
		setCueLine(line: number) {
			if (line === cueLine) {
				return;
			}

			cueLine = line;
			placeSelected();
		},
		/**
		 * replaces the track listener, immediately reporting tracks if any are available.
		 *
		 * @param fn listener for announced tracks
		 */
		onTracks(fn: (tracks: SubtitleTrack[]) => void) {
			onTracks = fn;
			if (tracks.length > 0) {
				fn(tracks);
			}
		},
		/** removes all tracks and drops the listener. */
		destroy() {
			onTracks = undefined;
			removeTracks();
		},
	};
};
