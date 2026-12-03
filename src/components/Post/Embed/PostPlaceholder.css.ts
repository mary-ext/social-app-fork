import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { iconSize } from '#/styles/tokens.css';

export const outer = style({
	boxSizing: 'border-box',
	display: 'flex',
	flexDirection: 'row',
	gap: 8,
	marginTop: 8,
	border: `1px solid ${vars.border.subtle}`,
	borderRadius: 8,
	padding: 12,
});

export const icon = style({
	width: iconSize.lg,
	height: iconSize.lg,
	color: vars.fg.secondary,
	flexShrink: 0,
});

export const trailing = style({
	display: 'flex',
	marginLeft: 'auto',
	flexShrink: 0,
});
