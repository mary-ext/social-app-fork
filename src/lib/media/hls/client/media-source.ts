declare const ManagedMediaSource: typeof MediaSource | undefined;

/** whether the selected implementation is Safari's ManagedMediaSource. */
export const isManagedMediaSource = typeof ManagedMediaSource !== 'undefined';

/** ManagedMediaSource or MediaSource; undefined if neither is available. */
export const MediaSourceClass = isManagedMediaSource
	? ManagedMediaSource
	: typeof MediaSource !== 'undefined'
		? MediaSource
		: undefined;

/** @returns whether the browser supports the HLS player. */
export const isHlsPlayerSupported = () => MediaSourceClass !== undefined;

/**
 * checks whether Media Source Extensions accept a MIME type.
 *
 * @param mimeType MIME type to check
 * @returns whether the MIME type is supported
 */
export const canPlayMimeType = (mimeType: string) => MediaSourceClass?.isTypeSupported(mimeType) ?? false;
