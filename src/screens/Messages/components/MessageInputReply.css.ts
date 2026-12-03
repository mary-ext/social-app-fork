import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { borderRadius, iconSize, space } from '#/styles/tokens.css';

export const root = style({
	display: 'flex',
	flex: 1,
	flexDirection: 'row',
	alignItems: 'flex-start',
	gap: space._2xs,
	marginTop: space.sm,
	marginInline: space.sm,
	padding: space.sm,
	border: `1px solid ${vars.border.strong}`,
	borderRadius: borderRadius.md,
});

export const textColumn = style({
	flex: 1,
	minWidth: 0,
});

export const italic = style({
	fontStyle: 'italic',
});

export const cancel = style({
	appearance: 'none',
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	paddingInline: space._2xs,
	border: 'none',
	background: 'none',
	cursor: 'pointer',
});

export const xIcon = style({
	width: iconSize.xs,
	height: iconSize.xs,
	color: vars.fg.primary,
});
