import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { borderRadius, space } from '#/styles/tokens.css';

export const card = style({
	display: 'flex',
	flex: 1,
	flexDirection: 'row',
	alignItems: 'center',
	minHeight: 40,
});

export const icon = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	marginRight: space.md,
	borderRadius: borderRadius.sm,
	backgroundColor: vars.accent.solid,
	width: 36,
	height: 36,
});

export const filterTimelineIcon = style({
	width: 22,
	height: 22,
	color: vars.accent.onSolid,
});
