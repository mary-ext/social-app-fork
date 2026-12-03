import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { iconSize } from '#/styles/tokens.css';

export const button = style({
	appearance: 'none',
	boxSizing: 'border-box',
	display: 'flex',
	flexDirection: 'row',
	gap: 14,
	alignItems: 'center',
	marginTop: 1,
	border: 'none',
	borderRadius: 0,
	backgroundColor: vars.bg.base,
	padding: '12px 20px',
	width: '100%',
	textAlign: 'left',
	color: 'inherit',
	cursor: 'pointer',
	selectors: {
		[hover()]: { backgroundImage: `linear-gradient(${vars.bg.hover}, ${vars.bg.hover})` },
	},
});

export const label = style({
	flex: 1,
	minWidth: 0,
});

export const arrowRotateCounterClockwiseIcon = style({
	width: iconSize.md,
	height: iconSize.md,
	color: vars.fg.secondary,
});
