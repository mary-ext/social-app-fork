import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { iconSize, space } from '#/styles/tokens.css';

import { rowInsetPadding } from './shared.css';

export const hero = style({
	display: 'flex',
	flexDirection: 'column',
	gap: space.md,
	alignItems: 'center',
	paddingBlock: space._2xl,
	paddingInline: rowInsetPadding,
	textAlign: 'center',
});

export const icon = style({
	width: iconSize._2xl,
	height: iconSize._2xl,
	color: vars.fg.subtle,
});

export const text = style({
	maxWidth: 220,
});
