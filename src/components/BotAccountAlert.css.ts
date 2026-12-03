import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { iconSize, space } from '#/styles/tokens.css';

export const body = style({
	display: 'flex',
	flexDirection: 'column',
});

export const icon = style({
	width: iconSize._4xl,
	height: iconSize._4xl,
	color: vars.fg.secondary,
	alignSelf: 'center',
	paddingBottom: space.md,
});

export const text = style({
	alignSelf: 'center',
	paddingBottom: space.xl,
	maxWidth: 300,
});
