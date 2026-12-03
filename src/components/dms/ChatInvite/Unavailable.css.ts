import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { iconSize } from '#/styles/tokens.css';

export const unavailable = style({
	display: 'flex',
	flexDirection: 'row',
	gap: 8,
	alignItems: 'center',
	color: vars.fg.secondary,
});

export const warningIcon = style({
	width: iconSize.lg,
	height: iconSize.lg,
});
