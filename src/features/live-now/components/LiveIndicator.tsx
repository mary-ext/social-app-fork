import { clsx } from 'clsx';

import * as styles from '#/features/live-now/components/LiveIndicator.css';

import { Text } from '#/components/Text';

import { m } from '#/paraglide/messages';

export function LiveIndicator({
	className,
	size = 'small',
}: {
	className?: string;
	size?: 'large' | 'small' | 'tiny';
}) {
	return (
		<div className={clsx(styles.container({ size }), className)}>
			<Text className={styles.pill({ size })} align="center" color="onNegative" weight="semiBold">
				{m['features.liveNow.badge.live']()}
			</Text>
		</div>
	);
}
