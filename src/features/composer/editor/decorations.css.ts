import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { withAlpha } from '#/styles/functions';

export const facet = style({
	color: vars.fg.link,
});

export const overflow = style({
	backgroundColor: withAlpha(vars.negative.solid, '20%'),
});
