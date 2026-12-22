import type { ReactNode } from 'react';

import type { Cover, LabelModerationCause } from '@atcute/bluesky-moderation';

import { unique } from '@mary-ext/array-fns';

import { clsx } from 'clsx';

import { sanitizeDisplayName } from '#/lib/display-names';
import { ADULT_CONTENT_LABELS } from '#/lib/moderation/self-labels';

import { getLabelStrings } from '#/state/moderation/use-label-info';
import { useModerationCauseDescription } from '#/state/moderation/use-moderation-cause-description';

import * as Dialog from '#/components/Dialog';
import { ModerationDetailsDialog } from '#/components/moderation/ModerationDetailsDialog';
import * as Collapsible from '#/components/primitives/collapsible';
import { Text } from '#/components/Text';

import { m } from '#/paraglide/messages';

import * as styles from './ContentHider.css';
import { useCoverReveal } from './use-cover-reveal';

const isAdultLabel = (cause: LabelModerationCause) =>
	ADULT_CONTENT_LABELS.some((label) => label === cause.label.val);

type ContentHiderProps = {
	cover: Cover | null | undefined;
	/** Always applied to the outer wrapper — carries the card chrome (border, radius). */
	className?: string;
	/** Added to the outer wrapper only when content is covered. */
	activeClassName?: string;
	/** Wraps the revealed children once the cover is overridden. */
	childContainerClassName?: string;
	children?: ReactNode | ((props: { active: boolean }) => ReactNode);
};

/**
 * hides moderated content, with a disclosure when overrides are permitted.
 *
 * @param props moderation cover, content, and wrapper classes
 * @returns the content wrapper with a moderation notice when covered
 */
export function ContentHider({
	cover,
	className,
	activeClassName,
	childContainerClassName,
	children,
}: ContentHiderProps) {
	if (!cover) {
		return (
			<div className={clsx(styles.outer, className)}>
				{typeof children === 'function' ? children({ active: false }) : children}
			</div>
		);
	}
	return (
		<ContentHiderActive
			cover={cover}
			className={className}
			activeClassName={activeClassName}
			childContainerClassName={childContainerClassName}
		>
			{typeof children === 'function' ? children({ active: true }) : children}
		</ContentHiderActive>
	);
}

function ContentHiderActive({
	cover,
	className,
	activeClassName,
	childContainerClassName,
	children,
}: {
	cover: Cover;
	className?: string;
	activeClassName?: string;
	childContainerClassName?: string;
	children?: ReactNode;
}) {
	const [isRevealed, setIsRevealed] = useCoverReveal(cover);
	const handle = Dialog.useDialogHandle();
	const cause = cover.causes[0];
	const desc = useModerationCauseDescription(cause);

	let labelName: string;
	if (cause.type === 'label' && cause.source === null) {
		const selfLabelCauses = cover.causes.filter(
			(candidate): candidate is LabelModerationCause =>
				candidate.type === 'label' && candidate.source === null,
		);
		// keep only the first adult-content self-label; later ones are dropped so the UI doesn't
		// stack duplicate "Adult Content" entries.
		const firstAdultIdx = selfLabelCauses.findIndex(isAdultLabel);
		const names = selfLabelCauses
			.filter((candidate, i) => i === firstAdultIdx || !isAdultLabel(candidate))
			.slice(0, 2)
			.map(({ labelDef }) => {
				if (labelDef.identifier === 'porn' || labelDef.identifier === 'sexual') {
					return m['common.moderation.adultContent']();
				}
				return getLabelStrings(labelDef).name;
			});

		labelName = unique(names).join(', ');
	} else if (desc.isSubjectAccount) {
		labelName = m['components.moderation.label.accountSuffix']({ name: desc.name });
	} else {
		labelName = desc.name;
	}

	const triggerInner = (
		<>
			<desc.icon className={styles.iconWrap} />
			<Text size="md" weight="medium" color="secondary" numberOfLines={2} className={styles.labelText}>
				{labelName}
			</Text>
			{!cover.noOverride && (
				<Text size="md_sub" weight="medium" color="primary" className={styles.toggleText}>
					{isRevealed ? m['common.action.hide']() : m['common.action.show']()}
				</Text>
			)}
		</>
	);

	return (
		<div className={clsx(styles.outer, className, activeClassName)}>
			<ModerationDetailsDialog handle={handle} modcause={cause} />
			{cover.noOverride ? (
				<Dialog.Trigger handle={handle} className={styles.blurButton} aria-label={desc.name}>
					{triggerInner}
				</Dialog.Trigger>
			) : (
				<Collapsible.Root open={isRevealed} onOpenChange={setIsRevealed}>
					<Collapsible.Trigger className={styles.blurButton} aria-label={desc.name}>
						{triggerInner}
					</Collapsible.Trigger>
					<Collapsible.Panel className={clsx(styles.panel, childContainerClassName)}>
						{children}
					</Collapsible.Panel>
				</Collapsible.Root>
			)}
			{desc.source && cause.type === 'label' && !isRevealed && (
				<Dialog.Trigger
					handle={handle}
					className={styles.learnMoreButton}
					aria-label={m['components.moderation.label.learnMore.aboutContent']()}
				>
					<Text size="md_sub" color="secondary">
						{desc.sourceType === 'user'
							? m['components.moderation.label.labeledByAuthor']()
							: m['components.moderation.label.labeledBy']({ source: sanitizeDisplayName(desc.source) })}{' '}
						<Text size="md_sub" color="link" className={styles.learnMoreLink}>
							{m['components.moderation.label.learnMore.dot']()}
						</Text>
					</Text>
				</Dialog.Trigger>
			)}
		</div>
	);
}
