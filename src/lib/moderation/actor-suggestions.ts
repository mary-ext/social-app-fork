import type { AnyProfileView } from '@atcute/bluesky';
import { moderateProfile, type ModerationContext, shouldFilter } from '@atcute/bluesky-moderation';

import { labelIsHideableOffense, withoutMutes } from '#/lib/moderation/causes';
import { toModerationContext } from '#/lib/moderation/preferences';
import { DEFAULT_LOGGED_OUT_PREFERENCES } from '#/lib/preferences/const';

const SIGNED_OUT_CONTEXT = toModerationContext(DEFAULT_LOGGED_OUT_PREFERENCES.moderationPrefs, {
	viewerDid: undefined,
});

/**
 * checks whether an account may be suggested while typing. muted accounts are kept, and typing out a full
 * handle surfaces any account short of a hideable offense.
 *
 * @param profile the account to check
 * @param query the lowercased search query
 * @param moderationOpts the viewer's moderation context; signed-out defaults apply when undefined
 * @returns whether the account may be suggested
 */
export const isActorSuggestable = (
	profile: AnyProfileView,
	query: string | undefined,
	moderationOpts: ModerationContext | undefined,
): boolean => {
	const decision = moderateProfile(profile, moderationOpts ?? SIGNED_OUT_CONTEXT);
	if (!shouldFilter(withoutMutes(decision), 'profile')) {
		return true;
	}
	return (
		profile.handle.toLowerCase() === query &&
		!decision.some((cause) => cause.type === 'label' && labelIsHideableOffense(cause.label))
	);
};
