import type { AppBskyLabelerDefs } from '@atcute/bluesky';
import type { Did } from '@atcute/lexicons';

/** did of the Bluesky-operated moderation labeler, applied as an app labeler. */
export const BSKY_LABELER_DID = 'did:plc:ar7c4by46qjdydhdevvrndac';

/** app-level moderation labeler dids. */
export const APP_LABELERS: readonly Did[] = [BSKY_LABELER_DID];

/**
 * whether a labeler is one this app applies for everyone, rather than one the viewer subscribed to.
 *
 * @param labeler the labeler's did or view
 * @returns whether the labeler is an app labeler
 */
export function isAppLabeler(
	labeler: Did | AppBskyLabelerDefs.LabelerView | AppBskyLabelerDefs.LabelerViewDetailed,
): boolean {
	const did = typeof labeler === 'string' ? labeler : labeler.creator.did;
	return APP_LABELERS.includes(did);
}
