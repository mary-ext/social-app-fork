import type { PropsWithChildren } from 'react';

import type { Cover } from '@atcute/bluesky-moderation';

import { useGoBack } from '#/lib/hooks/use-go-back';

import { useModerationCauseDescription } from '#/state/moderation/use-moderation-cause-description';

import * as Dialog from '#/components/Dialog';
import { ModerationDetailsDialog } from '#/components/moderation/ModerationDetailsDialog';
import { Text } from '#/components/Text';
import { Button, ButtonText } from '#/components/web/Button';

import { m } from '#/paraglide/messages';

import * as css from './ScreenHider.css';
import { useCoverReveal } from './use-cover-reveal';

export function ScreenHider({
	screenDescription,
	cover,
	className,
	children,
}: PropsWithChildren<{
	screenDescription: string;
	cover: Cover | null;
	className?: string;
}>) {
	const [isRevealed, setIsRevealed] = useCoverReveal(cover);
	const onPressBack = useGoBack();
	const handle = Dialog.useDialogHandle();
	const cause = cover?.causes[0];
	const desc = useModerationCauseDescription(cause);

	if (!cover || isRevealed) {
		return <div className={className}>{children}</div>;
	}

	const isNoPwi = cover.causes.some(
		(candidate) => candidate.type === 'label' && candidate.labelDef.identifier === '!no-unauthenticated',
	);
	return (
		<div className={css.container}>
			<div className={css.badgeWrap}>
				<div className={css.badge}>
					<desc.icon className={css.icon} />
				</div>
			</div>
			<Text className={css.title} size="_4xl" weight="semiBold">
				{isNoPwi ? m['common.session.signInRequiredTitle']() : m['common.moderation.contentWarning']()}
			</Text>
			{isNoPwi ? (
				<Text className={css.body} color="secondary" size="lg">
					{m['components.moderation.signInRequired.message']()}
				</Text>
			) : (
				<Text className={css.body} color="secondary" size="lg">
					{m['components.moderation.label.flaggedPrefix']({ type: screenDescription })}{' '}
					<Text color="primary" size="lg" weight="semiBold">
						{desc.name}.{' '}
					</Text>
					<Dialog.Trigger
						aria-label={m['components.moderation.label.learnMore.aboutWarning']()}
						className={css.learnMore}
						handle={handle}
					>
						<Text color="link" size="lg">
							{m['components.moderation.label.learnMore.label']()}
						</Text>
					</Dialog.Trigger>
				</Text>
			)}
			{!isNoPwi && <ModerationDetailsDialog handle={handle} modcause={cause} />}
			<div className={css.spacer} />
			<div className={css.buttonRow}>
				<Button
					className={css.pill}
					color="primary"
					label={m['common.action.goBack']()}
					onClick={onPressBack}
					size="large"
					variant="solid"
				>
					<ButtonText>{m['common.action.goBack']()}</ButtonText>
				</Button>
				{!cover.noOverride && (
					<Button
						className={css.pill}
						color="secondary"
						label={m['common.moderation.showAnyway']()}
						onClick={() => setIsRevealed(true)}
						size="large"
						variant="solid"
					>
						<ButtonText>{m['common.moderation.showAnyway']()}</ButtonText>
					</Button>
				)}
			</div>
		</div>
	);
}
