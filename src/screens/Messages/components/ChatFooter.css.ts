import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { borderRadius, iconSize, space } from '#/styles/tokens.css';

export const outer = style({
	padding: space.lg,
	paddingBottom: `calc(${space.lg}px + env(safe-area-inset-bottom, 0px))`,
});

export const pill = style({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	justifyContent: 'space-between',
	padding: space.md,
	borderRadius: borderRadius.full,
	background: vars.bg.muted,
});

export const inner = style({
	display: 'flex',
	flex: 1,
	flexDirection: 'row',
	alignItems: 'center',
	minHeight: 32,
});

export const textColumn = style({
	flex: 1,
	minWidth: 0,
});

export const icon = style({
	width: iconSize.lg,
	height: iconSize.lg,
	color: vars.fg.secondary,
	marginRight: space.sm,
});

export const action = style({
	appearance: 'none',
	marginInline: space.md,
	padding: 0,
	border: 'none',
	background: 'none',
	textAlign: 'left',
	cursor: 'pointer',
});
