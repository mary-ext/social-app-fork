import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';

export const icon = style({
	display: 'inline-block',
	color: vars.fg.secondary,
});

export const button = style({
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	transition: 'transform 0.1s',
	border: 0,
	background: 'none',
	padding: 0,
	color: vars.fg.secondary,
	cursor: 'pointer',
	selectors: {
		[hover()]: { transform: 'scale(1.1)' },
	},
});
