// timestamp drift and uneven track boundaries can leave gaps browsers won't cross.
const MAX_GAP = 0.5;
// seek inside the range to avoid boundary rounding.
const GAP_LANDING = 0.05;

const STALL_MARGIN = 0.5;

/**
 * finds the end of the buffered range covering a time, tolerating a small gap before its start.
 *
 * @param buffered buffered time ranges
 * @param time position in seconds
 * @returns end of the covering range in seconds, if any
 */
export const bufferedEndAt = (buffered: TimeRanges | undefined, time: number) => {
	if (!buffered) {
		return undefined;
	}

	for (let i = 0; i < buffered.length; i++) {
		const start = buffered.start(i);
		if (time < start - MAX_GAP) {
			return undefined;
		}
		const end = buffered.end(i);
		if (time <= end) {
			return end;
		}
	}

	return undefined;
};

/**
 * @param duration media duration in seconds
 * @param time position in seconds
 * @returns whether the position is within the stall margin of the media's end
 */
export const isNearEnd = (duration: number, time: number) => duration - time < STALL_MARGIN;

/**
 * @param duration media duration in seconds
 * @param buffered buffered time ranges
 * @param time position in seconds
 * @returns whether buffering at the position is sufficient for stall detection
 */
export const isBufferedAt = (duration: number, buffered: TimeRanges | undefined, time: number) => {
	const end = bufferedEndAt(buffered, time);
	if (end === undefined) {
		return false;
	}

	// short clips and final frames may have less than a full stall margin buffered.
	return end - time > STALL_MARGIN || isNearEnd(duration, end);
};

/**
 * seeks the playhead across a small gap to the next buffered range.
 *
 * @param video video element
 * @param buffered buffered time ranges
 * @returns whether the playhead was moved
 */
export const jumpGap = (video: HTMLVideoElement, buffered: TimeRanges | undefined) => {
	if (video.seeking || !buffered) {
		return false;
	}

	// a stuck playhead can sit a few frames short of the end of its range.
	const time = video.currentTime;
	let edge = time;
	for (let i = 0; i < buffered.length; i++) {
		const start = buffered.start(i);
		const end = buffered.end(i);
		if (time >= start && time <= end) {
			if (end - time > MAX_GAP) {
				return false;
			}
			edge = end;
		} else if (start > edge) {
			if (start - edge > MAX_GAP) {
				return false;
			}
			video.currentTime = Math.min(start + GAP_LANDING, end);
			return true;
		}
	}

	return false;
};
