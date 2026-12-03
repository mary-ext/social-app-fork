import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { recipe } from '#/styles/recipe';
import { borderRadius, space } from '#/styles/tokens.css';

export const card = recipe(
	{
		base: {
			borderWidth: 1,
			borderStyle: 'solid',
			borderRadius: borderRadius.sm,
			borderColor: vars.border.subtle,
			backgroundColor: vars.bg.base,
			padding: space.md,
		},
		variants: {
			interactive: {
				true: {
					selectors: {
						[hover()]: { borderColor: vars.border.strong },
					},
				},
			},
		},
	},
	{ debugId: 'card' },
);

export const revealedPad = style({
	paddingTop: 4,
});
