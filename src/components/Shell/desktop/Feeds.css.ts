import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { borderRadius, fontWeight, iconSize, space } from '#/styles/tokens.css';

export const group = style({
	display: 'flex',
	flexDirection: 'column',
	gap: space._2xs,
	alignItems: 'flex-start',
});

export const item = style({
	appearance: 'none',
	boxSizing: 'border-box',
	display: 'flex',
	gap: space.sm,
	alignItems: 'center',
	alignSelf: 'flex-start',
	transitionDuration: '100ms',
	transitionProperty: 'background-color, color',
	transitionTimingFunction: 'cubic-bezier(0.17, 0.73, 0.14, 1)',
	margin: 0,
	border: 'none',
	borderRadius: borderRadius.sm,
	background: 'transparent',
	paddingBlock: 6,
	paddingInline: space.sm,
	textAlign: 'left',
	textDecoration: 'none',
	color: vars.fg.secondary,
	cursor: 'pointer',
	selectors: {
		[hover()]: { color: vars.fg.primary },
		'&[data-pressed]': {
			backgroundColor: vars.accent.subtle,
			color: vars.fg.primary,
			fontWeight: fontWeight.semiBold,
		},
		'&:focus-visible': { outline: `2px solid ${vars.border.focus}`, outlineOffset: 2 },
	},
});

export const label = style({
	color: 'inherit',
});

const badge = {
	display: 'flex',
	flexShrink: 0,
	alignItems: 'center',
	justifyContent: 'center',
	borderRadius: borderRadius.xs,
	width: 20,
	height: 20,
} as const;

export const followingIcon = style({
	...badge,
	backgroundColor: vars.accent.solid,
});

export const avatar = style({
	flexShrink: 0,
});

export const morePlusBox = style({
	...badge,
	backgroundColor: vars.bg.muted,
	selectors: {
		[`${item}[data-pressed] &`]: { backgroundColor: vars.accent.subtleHover },
	},
});

export const skeleton = style({
	display: 'flex',
	flexDirection: 'column',
	gap: space._2xs,
});

export const skeletonRow = style({
	paddingBlock: 6,
	paddingInline: space.sm,
});

export const plusIcon = style({
	width: iconSize.sm,
	height: iconSize.sm,
});

export const filterTimelineIcon = style({
	width: 14,
	height: 14,
	color: vars.accent.onSolid,
});
