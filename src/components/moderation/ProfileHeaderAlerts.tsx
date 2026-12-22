import type { AnyProfileView } from '@atcute/bluesky';
import { getBadgeKey, type ModerationDecision, resolveProfile } from '@atcute/bluesky-moderation';

import { uniqueBy } from '@mary-ext/array-fns';

import * as Pills from '#/components/web/Pills';

export function ProfileHeaderAlerts({
	className,
	moderation,
	profile,
}: {
	className?: string;
	moderation: ModerationDecision;
	profile: AnyProfileView;
}) {
	const modui = resolveProfile(moderation, 'view');
	const mutedOnlyReposts = profile.viewer?.mutedOnlyReposts;

	if (!mutedOnlyReposts && modui.alerts.length === 0 && modui.informs.length === 0) {
		return null;
	}

	return (
		<Pills.Row className={className} size="lg">
			{uniqueBy(modui.alerts, getBadgeKey).map((cause) => (
				<Pills.Label cause={cause} key={getBadgeKey(cause)} size="lg" />
			))}
			{uniqueBy(modui.informs, getBadgeKey).map((cause) => (
				<Pills.Label cause={cause} key={getBadgeKey(cause)} size="lg" />
			))}
			{mutedOnlyReposts && <Pills.MutedOnlyReposts size="lg" />}
		</Pills.Row>
	);
}
