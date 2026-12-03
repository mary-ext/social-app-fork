import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';

export const link = style({
	display: 'flex',
	flexDirection: 'row',
	gap: 10,
	alignItems: 'center',
	paddingLeft: 16,
	textDecoration: 'none',
	cursor: 'pointer',
	selectors: {
		[hover()]: {
			backgroundColor: vars.bg.hoverSubtle,
		},
	},
});

export const spine = style({
	display: 'flex',
	flexDirection: 'column',
	flexShrink: 0,
	gap: 4,
	alignItems: 'center',
	width: 36,
});

export const segment = style({
	backgroundColor: vars.border.thread,
	width: 2,
	height: 9,
});

export const dash = style({
	backgroundColor: vars.border.default,
	width: 2,
	height: 2,
});
