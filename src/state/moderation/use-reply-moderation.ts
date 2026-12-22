import type { AppBskyFeedThreadgate } from '@atcute/bluesky';
import type { ModerationDecision } from '@atcute/bluesky-moderation';
import type { ResourceUri } from '@atcute/lexicons';
import { parseCanonicalResourceUri } from '@atcute/lexicons/syntax';

import { createReplyHiddenCause } from '#/lib/moderation/causes';

import { useSession } from '#/state/session';
import { useIsReplyHidden } from '#/state/threadgate-hidden-replies';

/**
 * extends a post's moderation decision with a badge when the viewer has hidden it from their own thread.
 *
 * @param moderation the post's moderation decision
 * @param options the post's URI, the URI of its thread's root, and the thread's threadgate record, if known
 * @returns the decision, unchanged unless the viewer hid the post
 */
export const useReplyModeration = (
	moderation: ModerationDecision,
	{
		uri,
		rootUri,
		threadgateRecord,
	}: {
		uri: ResourceUri;
		rootUri: ResourceUri;
		threadgateRecord: AppBskyFeedThreadgate.Main | undefined;
	},
): ModerationDecision => {
	const { currentAccount } = useSession();
	const isHidden = useIsReplyHidden(uri, threadgateRecord);

	if (!isHidden || !currentAccount || parseCanonicalResourceUri(rootUri).repo !== currentAccount.did) {
		return moderation;
	}
	return [...moderation, createReplyHiddenCause(uri, currentAccount.did)];
};
