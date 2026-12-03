import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';

export const facet = style({
	color: vars.fg.link,
});

export const overflow = style({
	backgroundColor: `color-mix(in srgb, ${vars.negative.solid} 20%, transparent)`,
});
