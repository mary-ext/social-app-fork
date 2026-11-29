import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { borderRadius, space } from '#/styles/tokens.css';

import { dividerInset, rowInset, rowRadius } from './shared.css';

const hidden = {
	transform: 'scale(0.95)',
	opacity: 0,
};

export const positioner = style({
	width: 'anchor-size(width)',
	minWidth: 300,
});

export const popup = style({
	vars: {
		[dividerInset]: '0px',
		[rowInset]: `${space.sm}px`,
		[rowRadius]: `${borderRadius.sm}px`,
	},
	boxSizing: 'border-box',
	transformOrigin: 'var(--transform-origin)',
	transitionDuration: '150ms',
	transitionProperty: 'opacity, transform',
	transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
	border: `1px solid ${vars.palette.contrast_100}`,
	borderRadius: borderRadius.md,
	boxShadow: vars.shadow.lg,
	backgroundColor: vars.palette.contrast_0,
	padding: space.xs,
	width: '100%',
	maxHeight: '70vh',
	overflowX: 'hidden',
	overflowY: 'auto',
	overscrollBehavior: 'contain',
	scrollPaddingBlock: space.xs,
	selectors: {
		'&[data-closed]': hidden,
	},
	'@starting-style': hidden,
});
