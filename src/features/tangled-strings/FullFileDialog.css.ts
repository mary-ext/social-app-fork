import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { iconSize, space } from '#/styles/tokens.css';

export const body = style({
	backgroundColor: vars.bg.subtle,
	overscrollBehaviorX: 'contain',
});

export const link = style({
	display: 'flex',
	flexDirection: 'row',
	gap: space.xs,
	alignItems: 'center',
});

export const linkIcon = style({
	width: iconSize.xs,
	height: iconSize.xs,
	color: vars.fg.link,
});
