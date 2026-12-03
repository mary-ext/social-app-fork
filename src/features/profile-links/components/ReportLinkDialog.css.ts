import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { borderRadius, iconSize, space } from '#/styles/tokens.css';

const ICON_SIZE = 32;

export const description = style({
	display: 'block',
	paddingBottom: space.sm,
	paddingInline: space.lg,
});

export const row = style({
	appearance: 'none',
	boxSizing: 'border-box',
	display: 'flex',
	flexDirection: 'row',
	gap: space.md,
	alignItems: 'center',
	border: 'none',
	backgroundColor: 'transparent',
	paddingBlock: space.md,
	paddingInline: space.lg,
	width: '100%',
	textAlign: 'start',
	color: 'inherit',
	cursor: 'pointer',
	selectors: {
		[hover()]: { backgroundColor: vars.bg.subtle },
	},
});

export const rowText = style({
	display: 'flex',
	flex: 1,
	flexDirection: 'column',
	minWidth: 0,
});

export const iconSlot = style({
	display: 'grid',
	flexShrink: 0,
	placeContent: 'center',
	width: ICON_SIZE,
	height: ICON_SIZE,
});

export const supportIcon = style([
	iconSlot,
	{
		border: `1px solid ${vars.positive.border}`,
		borderRadius: borderRadius.full,
		backgroundColor: vars.positive.subtle,
		color: vars.positive.fg,
	},
]);

export const supportLogo = style({
	width: iconSize.md,
	height: iconSize.md,
});

export const globe = style({
	width: iconSize.lg,
	height: iconSize.lg,
	color: vars.fg.secondary,
});

export const chevron = style({
	flexShrink: 0,
	width: iconSize.md,
	height: iconSize.md,
	color: vars.fg.subtle,
});
