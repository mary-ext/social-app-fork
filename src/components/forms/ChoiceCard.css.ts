import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { iconSize, space } from '#/styles/tokens.css';

export const list = style({
	display: 'flex',
	flexDirection: 'column',
	gap: space.sm,
});

const checked = '&[data-checked]';

export const card = style({
	boxSizing: 'border-box',
	display: 'flex',
	gap: space.md,
	alignItems: 'center',
	transitionDuration: '100ms',
	transitionProperty: 'background-color, border-color, box-shadow',
	border: `1px solid ${vars.border.subtle}`,
	borderRadius: 14,
	backgroundColor: vars.bg.base,
	paddingBlock: 10,
	paddingRight: 14,
	paddingLeft: 10,
	width: '100%',
	cursor: 'pointer',
	selectors: {
		[hover(':not([data-checked], [data-disabled])')]: {
			borderColor: vars.border.default,
			backgroundColor: vars.bg.subtle,
		},
		[checked]: {
			borderColor: vars.accent.solid,
			boxShadow: `inset 0 0 0 1px ${vars.accent.solid}`,
			backgroundColor: vars.accent.subtle,
		},
		'&:has(> input:focus-visible)': {
			outline: `2px solid ${vars.border.focus}`,
			outlineOffset: 2,
		},
		'&[data-disabled]': {
			opacity: 0.5,
			cursor: 'default',
		},
	},
});

export const icon = style({
	boxSizing: 'border-box',
	display: 'flex',
	flexShrink: 0,
	alignItems: 'center',
	justifyContent: 'center',
	transitionDuration: '100ms',
	transitionProperty: 'background-color, color',
	borderRadius: 10,
	backgroundColor: vars.bg.muted,
	padding: (36 - iconSize.lg) / 2,
	width: 36,
	height: 36,
	color: vars.fg.secondary,
	selectors: {
		[`${card}[data-checked] &`]: {
			backgroundColor: vars.accent.subtleHover,
			color: vars.accent.onSubtle,
		},
	},
});

export const title = style({
	flex: 1,
	minWidth: 0,
	selectors: {
		[`${card}:not([data-checked]) &`]: {
			color: vars.fg.secondary,
		},
		[`${card}[data-checked] &`]: {
			fontWeight: 600,
		},
	},
});
