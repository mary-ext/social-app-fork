import { style } from '@vanilla-extract/css';

import { LINEAR_AVI_WIDTH, OUTER_SPACE } from '#/screens/PostThread/const';

import { vars } from '#/styles/contract.css';
import { borderRadius, iconSize, space } from '#/styles/tokens.css';

export const outer = style({
	display: 'flex',
	flexDirection: 'column',
	marginBottom: space.xs,
	paddingTop: OUTER_SPACE / 1.2,
	paddingRight: OUTER_SPACE,
	paddingLeft: OUTER_SPACE,
});

export const row = style({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	borderRadius: borderRadius.sm,
	backgroundColor: vars.bg.subtle,
	paddingTop: OUTER_SPACE / 1.2,
	paddingBottom: OUTER_SPACE / 1.2,
	color: vars.fg.secondary,
});

export const iconCell = style({
	display: 'flex',
	flexDirection: 'row',
	justifyContent: 'center',
	width: LINEAR_AVI_WIDTH,
});

export const icon = style({
	width: iconSize.lg,
	height: iconSize.lg,
});
