import type { ComAtprotoLabelDefs } from '@atcute/atproto';
import {
	type ModerationCause,
	type ModerationCauseBase,
	type ModerationDecision,
	ModerationPriority,
} from '@atcute/bluesky-moderation';
import type { Did, ResourceUri } from '@atcute/lexicons';

/** cause for a reply hidden from its thread through the thread's threadgate. */
interface ReplyHiddenModerationCause extends ModerationCauseBase {
	type: 'reply-hidden';
	/** the hidden reply */
	subject: ResourceUri;
	/** the thread author who hid it */
	source: Did;
}

declare module '@atcute/bluesky-moderation' {
	interface ModerationCauseRegistry {
		'reply-hidden': ReplyHiddenModerationCause;
	}
}

/**
 * creates a badge-only cause for a reply hidden through a threadgate.
 *
 * @param uri the hidden reply
 * @param hiddenBy the thread author who hid it
 * @returns the cause, to be appended to the reply's moderation decision
 */
export const createReplyHiddenCause = (uri: ResourceUri, hiddenBy: Did): ModerationCause => ({
	type: 'reply-hidden',
	subject: uri,
	priority: ModerationPriority.Inform,
	source: hiddenBy,
	effects: { content: { badge: { list: 'inform', view: 'inform' } } },
	noOverride: false,
	downgraded: false,
});

/**
 * drops account mutes from a decision, for surfaces that show muted accounts.
 *
 * @param decision the decision to filter
 * @returns the decision without account mutes
 */
export const withoutMutes = (decision: ModerationDecision): ModerationDecision =>
	decision.filter((cause) => cause.type !== 'muted');

export function labelIsHideableOffense(label: ComAtprotoLabelDefs.Label): boolean {
	return ['!hide', '!takedown'].includes(label.val);
}
