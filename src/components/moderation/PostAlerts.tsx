import { type ContentModeration, getBadgeKey } from '@atcute/bluesky-moderation';

import { uniqueBy } from '@mary-ext/array-fns';

import { clsx } from 'clsx';

import * as Pills from '#/components/web/Pills';

import * as styles from './PostAlerts.css';

export function PostAlerts({
	className,
	modui,
	size = 'sm',
}: {
	className?: string;
	modui: Pick<ContentModeration, 'alerts' | 'informs'>;
	size?: Pills.CommonProps['size'];
}) {
	if (modui.alerts.length === 0 && modui.informs.length === 0) {
		return null;
	}

	return (
		<Pills.Row className={clsx(size === 'sm' && styles.smOffset, className)} size={size}>
			{uniqueBy(modui.alerts, getBadgeKey).map((cause) => (
				<Pills.Label cause={cause} key={getBadgeKey(cause)} noBg={size === 'sm'} size={size} />
			))}
			{uniqueBy(modui.informs, getBadgeKey).map((cause) => (
				<Pills.Label cause={cause} key={getBadgeKey(cause)} noBg={size === 'sm'} size={size} />
			))}
		</Pills.Row>
	);
}
