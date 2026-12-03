import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover, HOVER, MOUSE, PRESSED } from '#/styles/interaction';
import { space } from '#/styles/tokens.css';

export const body = style({
	display: 'flex',
	flexDirection: 'column',
	gap: space.lg,
	paddingBlock: space.lg,
	paddingInline: space.lg,
});

export const loaderWrap = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	padding: space.lg,
});

export const chipWrap = style({
	display: 'flex',
	flexDirection: 'row',
	flexWrap: 'wrap',
	gap: space.sm,
});

export const chip = style({
	transitionDuration: '100ms',
	transitionProperty: 'background-color',
	borderRadius: 999,
	backgroundColor: vars.bg.muted,
	paddingBlock: space.sm,
	paddingInline: space.xl,
	cursor: 'pointer',
	selectors: {
		[hover()]: { backgroundColor: vars.bg.mutedHover },
		'&[data-checked]': { backgroundColor: vars.inverted.solid },
		[`${MOUSE} &[data-checked]${HOVER}, &[data-checked]${PRESSED}`]: {
			backgroundColor: vars.inverted.solidHover,
		},
		'&:has(> input:focus-visible)': { outline: `2px solid ${vars.border.focus}`, outlineOffset: 2 },
	},
});

export const chipText = style({
	color: vars.fg.primary,
	selectors: {
		'[data-checked] &': { color: vars.inverted.onSolid },
	},
});
