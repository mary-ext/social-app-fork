import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';

export const track = style({
	overflow: 'hidden',
	borderRadius: 999,
	backgroundColor: vars.bg.mutedHover,
	width: '100%',
	height: 6,
});

export const fill = style({
	transitionDuration: '200ms',
	transitionProperty: 'width',
	transitionTimingFunction: 'ease-out',
	borderRadius: 'inherit',
	backgroundColor: vars.accent.solid,
	height: '100%',
});
