import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { iconSize, space } from '#/styles/tokens.css';

export const nav = style({
	display: 'flex',
	borderTop: `1px solid ${vars.border.subtle}`,
	paddingBlock: space.xs,
	paddingInline: space.sm,
	overflowX: 'auto',
	scrollPaddingInline: space.sm,
});

export const navButton = style({
	appearance: 'none',
	display: 'flex',
	flex: '0 0 auto',
	alignItems: 'center',
	justifyContent: 'center',
	border: '1px solid transparent',
	borderRadius: 8,
	background: 'transparent',
	width: 36,
	height: 36,
	color: vars.fg.secondary,
	cursor: 'pointer',
	selectors: {
		[hover()]: { backgroundColor: vars.bg.muted },
		'&:focus-visible': { outline: `2px solid ${vars.border.focus}` },
		'&[data-disabled]': { opacity: 0.4, cursor: 'default' },
		'&[data-pressed]': { color: vars.accent.fg },
	},
});

export const navIcon = style({
	width: iconSize.lg,
	height: iconSize.lg,
});
