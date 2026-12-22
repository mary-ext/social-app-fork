import type { ComponentProps, MouseEvent } from 'react';

import type { AnyProfileView } from '@atcute/bluesky';
import type { ContentListModeration, Cover } from '@atcute/bluesky-moderation';

import { useQueryClient } from '@tanstack/react-query';
import { clsx } from 'clsx';

import { INTERACTIVE_SELECTOR } from '#/lib/browser/interactive';
import { mergeRefs } from '#/lib/utils/merge-refs';

import { useModerationCauseDescription } from '#/state/moderation/use-moderation-cause-description';
import { unstableCacheProfileView } from '#/state/queries/profile/unstable-cache';

import { BlockLink } from '#/components/BlockLink';
import * as Dialog from '#/components/Dialog';
import { ModerationDetailsDialog } from '#/components/moderation/ModerationDetailsDialog';
import { Text } from '#/components/Text';

import { m } from '#/paraglide/messages';

import * as styles from './PostHider.css';
import { useCoverReveal } from './use-cover-reveal';

type Props = ComponentProps<typeof BlockLink> & {
	disabled: boolean;
	/** Diameter of the cause-icon circle (aligns with the avatar it stands in for). */
	iconSize: number;
	/** Per-surface margins on the icon circle. */
	iconClassName?: string;
	modui: ContentListModeration;
	profile: AnyProfileView;
	/** Chrome override for the warning row (background/padding per surface). */
	hiderClassName?: string;
};

/**
 * renders a post or a click-to-reveal moderation warning.
 *
 * @param modui list moderation; its filters cover the post too, as threads don't omit posts
 * @param ref receives the post link or warning row
 */
export function PostHider({
	to,
	disabled,
	modui,
	hiderClassName,
	children,
	iconSize,
	iconClassName,
	profile,
	ref,
	...props
}: Props) {
	const queryClient = useQueryClient();
	const handle = Dialog.useDialogHandle();
	const cover = getPostCover(modui);
	const [isRevealed, setIsRevealed] = useCoverReveal(cover);
	const cause = cover?.causes[0];
	const desc = useModerationCauseDescription(cause);

	const onBeforePress = () => {
		unstableCacheProfileView(queryClient, profile);
	};

	if (!cover || (disabled && !cover.noOverride) || isRevealed) {
		// `display: contents` host: post bodies arrive as a component (or multiple elements), so BlockLink —
		// which clones a single DOM child to inject the press handlers — needs a real element to land them on,
		// without adding a layout box.
		return (
			<BlockLink ref={ref} to={to} onBeforePress={onBeforePress} {...props}>
				<div style={{ display: 'contents' }}>{children}</div>
			</BlockLink>
		);
	}

	const onRowClick = (ev: MouseEvent<HTMLDivElement>) => {
		const interactive = ev.target instanceof Element ? ev.target.closest(INTERACTIVE_SELECTOR) : null;
		if (interactive === null || !ev.currentTarget.contains(interactive)) {
			setIsRevealed(true);
		}
	};

	return (
		<div
			ref={mergeRefs<HTMLElement>([ref])}
			className={clsx(styles.row, !cover.noOverride && styles.revealable, hiderClassName)}
			onClick={cover.noOverride ? undefined : onRowClick}
		>
			<ModerationDetailsDialog handle={handle} modcause={cause} />
			<Dialog.Trigger
				handle={handle}
				className={styles.iconButton}
				aria-label={m['components.moderation.label.learnMore.aboutWarning']()}
			>
				<span
					className={clsx(styles.iconCircle, iconClassName)}
					style={{ borderRadius: iconSize, height: iconSize, width: iconSize }}
				>
					<desc.icon className={styles.icon} />
				</span>
			</Dialog.Trigger>
			<Text className={styles.name} color="secondary" numberOfLines={1}>
				{desc.name}
			</Text>
			{!cover.noOverride && (
				<button
					type="button"
					className={styles.toggle}
					aria-label={m['components.moderation.label.showContent']()}
					onClick={() => {
						setIsRevealed(true);
					}}
				>
					<Text color="link">{m['common.action.show']()}</Text>
				</button>
			)}
		</div>
	);
}

function getPostCover({ cover, filters }: ContentListModeration): Cover | null {
	if (cover) {
		return cover;
	}
	// threads keep posts that lists would omit, so cover those instead. causes are "downgraded" when they
	// originate from embedded content, which should *only* drive filtering in feeds.
	const filter = filters.find((cause) => !cause.downgraded);
	return filter ? { causes: [filter], noOverride: false } : null;
}
