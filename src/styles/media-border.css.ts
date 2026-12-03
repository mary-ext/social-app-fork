import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';

const hairline = style({
	boxSizing: 'border-box',
	borderWidth: 1,
	borderStyle: 'solid',
	'@media': {
		'(min-resolution: 2dppx)': { borderWidth: 0.5 },
	},
});

export const mediaBorder = style([hairline, { borderColor: vars.border.media }]);

export const mediaBorderOpaque = style([hairline, { borderColor: vars.border.subtle }]);

export const mediaOverlay = style({
	position: 'absolute',
	inset: 0,
	pointerEvents: 'none',
});
