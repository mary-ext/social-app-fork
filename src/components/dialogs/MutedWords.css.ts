import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';

export const error = style({
	borderRadius: 8,
	backgroundColor: vars.negative.solid,
	padding: 12,
});

export const errorText = style({ fontStyle: 'italic' });
