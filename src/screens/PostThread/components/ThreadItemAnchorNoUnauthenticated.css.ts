import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { iconSize, space } from '#/styles/tokens.css';

export const container = style({
	padding: space.lg,
});

export const text = style({
	fontStyle: 'italic',
});

export const lockIcon = style({
	width: iconSize.lg,
	height: iconSize.lg,
	color: vars.fg.secondary,
});
