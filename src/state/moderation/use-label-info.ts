import type { ComAtprotoLabelDefs } from '@atcute/atproto';
import type { AppBskyLabelerDefs } from '@atcute/bluesky';
import {
	getLabelStrings as getCustomLabelStrings,
	type InterpretedLabelDefinition,
	interpretLabelValueDefinition,
	lookupLabelDefinition,
} from '@atcute/bluesky-moderation';

import { getGlobalLabelStrings, type GlobalLabelStrings } from '#/state/moderation/global-label-strings';
import { useLabelDefinitions } from '#/state/moderation/label-defs';

import { LOCALE } from '#/locale/intl/locale';

interface LabelInfo {
	label: ComAtprotoLabelDefs.Label;
	def: InterpretedLabelDefinition;
	strings: GlobalLabelStrings;
	labeler: AppBskyLabelerDefs.LabelerViewDetailed | undefined;
}

export function useLabelInfo(label: ComAtprotoLabelDefs.Label): LabelInfo {
	const { labelDefs, labelers } = useLabelDefinitions();
	const def =
		lookupLabelDefinition(label, labelDefs) ??
		// unknown labels get a noop definition
		interpretLabelValueDefinition({
			blurs: 'none',
			defaultSetting: 'ignore',
			identifier: label.val,
			locales: [],
			severity: 'none',
		});
	return {
		label,
		def,
		strings: getLabelStrings(def),
		labeler: labelers.find((labeler) => label.src === labeler.creator.did),
	};
}

/**
 * picks the name and description to show for a label. global labels use the app's own strings.
 *
 * @param def the label definition
 * @returns the strings in the app's language, or the closest available
 */
export function getLabelStrings(def: InterpretedLabelDefinition): GlobalLabelStrings {
	return (
		getGlobalLabelStrings(def.identifier) ??
		getCustomLabelStrings(def, [LOCALE]) ?? {
			name: def.identifier,
			description: `Labeled "${def.identifier}"`,
		}
	);
}
