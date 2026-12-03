import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';

const box = style({
	boxSizing: 'border-box',
	display: 'flex',
	flexShrink: 0,
	alignItems: 'center',
	justifyContent: 'center',
	transitionDuration: '100ms',
	transitionProperty: 'background-color, border-color',
	border: `2px solid ${vars.border.strong}`,
	width: 22,
	height: 22,
	selectors: {
		':is([data-checked], [data-indeterminate]) > &': {
			borderColor: vars.accent.solid,
			backgroundColor: vars.accent.solid,
		},
	},
});

export const radio = style([box, { borderRadius: 999 }]);

export const radioDot = style({
	borderRadius: 999,
	backgroundColor: vars.accent.onSolid,
	width: 8,
	height: 8,
});

export const checkbox = style([
	box,
	{
		position: 'relative',
		borderRadius: 6,
		selectors: {
			'[data-indeterminate] > &::after': {
				position: 'absolute',
				backgroundColor: vars.accent.onSolid,
				width: 10,
				height: 2,
				content: '""',
			},
		},
	},
]);

export const checkboxIndicator = style({
	display: 'flex',
	selectors: {
		'[data-indeterminate] > * > &': { visibility: 'hidden' },
	},
});

// keep the tick legible on the accent fill even when the container overrides text color
export const checkIcon = style({
	width: 14,
	height: 14,
	color: vars.accent.onSolid,
});
