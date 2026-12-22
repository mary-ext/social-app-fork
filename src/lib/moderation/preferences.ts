import {
	createModerationContext,
	type InterpretedLabelMapping,
	interpretMutedWordPreference,
	type LabelPreferences,
	type ModerationContext,
	withKeywordFilters,
	withLabels,
	withRelationships,
} from '@atcute/bluesky-moderation';
import type { Did } from '@atcute/lexicons';

import type { BskyPreferences, LabelVisibility } from '#/lib/moderation/preferences-types';

/**
 * converts the app's moderation preferences into the moderation engine's label preferences.
 *
 * @param moderationPrefs the app's moderation preferences
 * @returns the label preferences
 */
export const toLabelPreferences = (moderationPrefs: BskyPreferences['moderationPrefs']): LabelPreferences => {
	const labelers: LabelPreferences['labelers'] = {};
	for (const { did, labels } of moderationPrefs.labelers) {
		// a labeler can be listed twice, in which case only the first entry carries its label preferences
		labelers[did] ??= labels;
	}
	return {
		adultContentEnabled: moderationPrefs.adultContentEnabled,
		global: moderationPrefs.labels,
		labelers,
	};
};

/**
 * builds the moderation context the app evaluates content with.
 *
 * @param moderationPrefs the app's moderation preferences
 * @param options `viewerDid` is the signed-in account, if any; `labelDefs` holds custom label definitions
 *   keyed by labeler
 * @returns the moderation context
 */
export const toModerationContext = (
	moderationPrefs: BskyPreferences['moderationPrefs'],
	{ viewerDid, labelDefs }: { viewerDid: Did | undefined; labelDefs?: Record<Did, InterpretedLabelMapping> },
): ModerationContext =>
	createModerationContext({
		viewerDid,
		features: [
			withLabels({ preferences: toLabelPreferences(moderationPrefs), definitions: labelDefs }),
			withRelationships(),
			withKeywordFilters(
				moderationPrefs.mutedWords.map((word) => interpretMutedWordPreference(word)),
				{ notifications: true },
			),
		],
	});

/** default visibility for the self-applied adult/graphic labels when the user has no stored preference. */
export const DEFAULT_LABEL_SETTINGS: Record<string, LabelVisibility> = {
	'graphic-media': 'warn',
	nudity: 'ignore',
	porn: 'hide',
	sexual: 'warn',
};
