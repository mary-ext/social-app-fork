import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';

export const skeleton = style({
	opacity: 0.3,
	backgroundColor: vars.bg.subtle,
	color: vars.fg.primary,
});
