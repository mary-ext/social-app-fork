import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { borderRadius, iconSize, space } from '#/styles/tokens.css';

export const pill = style({
	display: 'inline-flex',
	flexDirection: 'row',
	alignItems: 'center',
	alignSelf: 'flex-start',
	gap: space.xs,
	borderRadius: borderRadius.full,
	backgroundColor: vars.bg.muted,
	paddingBlock: 6,
	paddingInline: space.sm,
	textDecoration: 'none',
	color: vars.fg.primary,
});

export const shieldIcon = style({
	width: iconSize.sm,
	height: iconSize.sm,
	color: vars.fg.primary,
});
