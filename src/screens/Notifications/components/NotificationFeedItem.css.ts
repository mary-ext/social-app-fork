import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { recipe } from '#/styles/recipe';
import { iconSize } from '#/styles/tokens.css';

export const NOTIF_AVI_SIZE = 32;
export const POST_AVI_SIZE = 36;
export const ICON_SIZE = 24;

/** excludes follow controls from the row hover highlight. */
export const followControl = style({
	display: 'contents',
});

const rowHover = hover(`:not(:has(${followControl}:hover))`);

export const outer = recipe(
	{
		base: {
			boxSizing: 'border-box',
			display: 'flex',
			position: 'relative',
			flexDirection: 'row',
			gap: 12,
			alignItems: 'flex-start',
			borderTopWidth: 0,
			borderTopStyle: 'solid',
			borderTopColor: vars.border.subtle,
			paddingBlock: 12,
			paddingInline: 16,
			overflow: 'hidden',
			cursor: 'pointer',
			selectors: {
				[rowHover]: {
					backgroundColor: vars.bg.hoverSubtle,
				},
			},
		},
		variants: {
			topBorder: { true: { borderTopWidth: 1 } },
			unread: {
				true: {
					borderTopColor: vars.accent.border,
					backgroundColor: vars.bg.unread,
					selectors: {
						[rowHover]: {
							backgroundImage: `linear-gradient(${vars.bg.hoverSubtle}, ${vars.bg.hoverSubtle})`,
						},
					},
				},
			},
		},
	},
	{ debugId: 'outer' },
);

export const iconColumn = style({
	boxSizing: 'border-box',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'flex-end',
	padding: (NOTIF_AVI_SIZE - ICON_SIZE) / 2,
	width: POST_AVI_SIZE,
});

export const content = style({
	display: 'flex',
	flex: 1,
	flexDirection: 'column',
	minWidth: 0,
});

export const authorsTrigger = style({
	display: 'flex',
	flexDirection: 'row',
	gap: 8,
	alignItems: 'center',
	padding: 0,
	height: NOTIF_AVI_SIZE,
	cursor: 'pointer',
});

export const avatarsRow = style({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	userSelect: 'none',
});

export const moreCount = style({
	paddingInline: 6,
	fontVariantNumeric: 'proportional-nums',
});

export const authorChevron = style({
	display: 'flex',
	flexShrink: 0,
	alignItems: 'center',
});

export const authorsCollapsible = style({
	selectors: {
		'&::details-content': {
			transitionDuration: '200ms',
			transitionProperty: 'block-size, content-visibility, opacity',
			transitionTimingFunction: 'ease',
			opacity: 0,
		},
		'&[open]::details-content': {
			opacity: 1,
		},
	},
	'@media': {
		'(prefers-reduced-motion: reduce)': {
			selectors: {
				'&::details-content': {
					transition: 'none',
				},
			},
		},
	},
});

export const expandContent = style({
	paddingTop: 8,
	paddingBottom: 12,
});

export const expandCardGap = style({
	paddingBottom: 12,
});

export const notifText = style({
	display: 'block',
	paddingTop: 6,
});

export const badgeWrap = style({
	display: 'inline-flex',
	position: 'relative',
	top: 2,
	paddingRight: 2,
	paddingLeft: 3,

	':empty': {
		display: 'none',
	},
});

export const followBtnWrap = style({
	display: 'flex',
	alignItems: 'flex-start',
	paddingTop: 8,
});

export const sayHelloBtn = style({
	marginLeft: 'auto',
});

export const additionalWrap = style({
	paddingTop: 2,
});

export const additionalPostEmbed = style({
	marginTop: 6,
	opacity: 0.8,
});

export const feedCardWrap = style({
	paddingTop: 6,
});

export const viaStarterPack = style({
	display: 'block',
	paddingTop: 4,
});

export const viaStarterPackIcon = style({
	width: iconSize.sm,
	height: iconSize.sm,
	color: vars.accent.solid,
	display: 'inline-block',
	position: 'relative',
	top: 2,
	marginRight: 3,
});

export const starterPackBox = style({
	marginTop: 8,
	borderWidth: 1,
	borderStyle: 'solid',
	borderRadius: 8,
	borderColor: vars.border.subtle,
	padding: 8,
});

export const likeIcon = style({
	width: iconSize.xl,
	height: iconSize.xl,
	color: vars.social.like,
});

export const repostIcon = style({
	width: iconSize.xl,
	height: iconSize.xl,
	color: vars.social.repost,
});

export const avatarBadgeIcon = style({
	width: iconSize.xl,
	height: iconSize.xl,
	color: vars.accent.solid,
});

export const starterPackIcon = style({
	width: iconSize.xl,
	height: iconSize.xl,
});

export const verifiedIcon = style({
	width: iconSize._2xl,
	height: iconSize._2xl,
	color: vars.accent.solid,
});

export const unverifiedIcon = style({
	width: iconSize._2xl,
	height: iconSize._2xl,
	color: vars.fg.muted,
});

export const repostViaRepostIcon = style({
	width: iconSize._2xl,
	height: iconSize._2xl,
	color: vars.social.repost,
});

export const bellRingingIcon = style({
	width: iconSize._2xl,
	height: iconSize._2xl,
	color: vars.accent.solid,
});

export const chevronUpIcon = style({
	width: iconSize.sm,
	height: iconSize.sm,
	color: vars.fg.primary,
});

export const chevronDownIcon = style({
	width: iconSize.sm,
	height: iconSize.sm,
	color: vars.fg.secondary,
});
