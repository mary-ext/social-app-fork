import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';

export const button = style({
	display: 'inline-flex',
	transition: 'transform 0.1s',
	border: 0,
	background: 'none',
	padding: 0,
	cursor: 'pointer',
	selectors: {
		[hover()]: { transform: 'scale(1.1)' },
	},
});

export const check = style({ color: vars.accent.solid });

export const checkMuted = style({ color: vars.bg.mutedHover });
