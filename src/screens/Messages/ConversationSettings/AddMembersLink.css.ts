import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover, hoverWithin } from '#/styles/interaction';
import { borderRadius, iconSize, space } from '#/styles/tokens.css';

export const row = style({
	boxSizing: 'border-box',
	display: 'flex',
	gap: space.md,
	alignItems: 'center',
	justifyContent: 'space-between',
	outline: 'none',
	border: 'none',
	background: 'none',
	paddingBlock: space.sm,
	paddingInline: space.lg,
	textAlign: 'start',
	cursor: 'pointer',

	selectors: {
		'&:disabled': { cursor: 'default' },
		'&:focus-visible:not(:disabled)': {
			outline: `2px solid ${vars.border.focus}`,
			outlineOffset: -2,
			backgroundColor: vars.bg.subtle,
		},
		[hover(':not(:disabled)')]: {
			backgroundColor: vars.bg.subtle,
		},
	},
});

export const content = style({
	display: 'flex',
	gap: space.md,
	alignItems: 'center',
});

export const iconCircle = style({
	display: 'flex',
	flexShrink: 0,
	alignItems: 'center',
	justifyContent: 'center',
	borderRadius: borderRadius.full,
	backgroundColor: vars.bg.muted,
	width: 40,
	height: 40,

	selectors: {
		[`${row}:focus-visible:not(:disabled) &`]: { backgroundColor: vars.bg.mutedHover },
		[hoverWithin(row, ':not(:disabled)')]: {
			backgroundColor: vars.bg.mutedHover,
		},
	},
});

export const plusIcon = style({
	width: iconSize.sm,
	height: iconSize.sm,
	color: vars.fg.primary,
});

export const chevronIcon = style({
	width: iconSize.md,
	height: iconSize.md,
	color: vars.fg.secondary,
});
