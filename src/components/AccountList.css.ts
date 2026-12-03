import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover, hoverWithin } from '#/styles/interaction';
import { borderRadius, iconSize, space } from '#/styles/tokens.css';

const avatarSize = 40;

export const row = style({
	boxSizing: 'border-box',
	display: 'flex',
	gap: space.md,
	alignItems: 'center',
	padding: space.lg,
	width: '100%',
	textAlign: 'start',
	selectors: {
		'&:not(:last-child)': { borderBottom: `1px solid ${vars.border.subtle}` },
	},
});

export const rowInteractive = style({
	appearance: 'none',
	border: 'none',
	background: 'none',
	color: vars.fg.primary,
	font: 'inherit',
	cursor: 'pointer',
	selectors: {
		[hover()]: { backgroundColor: vars.bg.hover },
	},
});

export const addAvatar = style({
	display: 'flex',
	flexShrink: 0,
	alignItems: 'center',
	justifyContent: 'center',
	borderRadius: borderRadius.full,
	backgroundColor: vars.bg.subtle,
	width: avatarSize,
	height: avatarSize,
	color: vars.fg.subtle,
	selectors: {
		[hoverWithin(rowInteractive)]: {
			backgroundImage: `linear-gradient(${vars.bg.hover}, ${vars.bg.hover})`,
		},
	},
});

export const addLabel = style({
	flex: 1,
	minWidth: 0,
});

export const check = style({
	display: 'flex',
	flexShrink: 0,
	alignItems: 'center',
	justifyContent: 'center',
	borderRadius: borderRadius.full,
	backgroundColor: vars.positive.solid,
	width: 20,
	height: 20,
	color: vars.positive.onSolid,
});

export const chevron = style({
	width: iconSize.lg,
	height: iconSize.lg,
	color: vars.fg.subtle,
	flexShrink: 0,
});

export const container = style({
	display: 'flex',
	flexDirection: 'column',
	border: `1px solid ${vars.border.subtle}`,
	borderRadius: borderRadius.lg,
	overflow: 'hidden',
});

export const rowActive = style({
	backgroundColor: vars.bg.subtle,
});

export const addIcon = style({
	width: iconSize.lg,
	height: iconSize.lg,
});

export const checkIcon = style({
	width: iconSize.xs,
	height: iconSize.xs,
});
