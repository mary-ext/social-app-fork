import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { recipe } from '#/styles/recipe';
import { space } from '#/styles/tokens.css';

export const container = recipe(
	{
		base: {
			display: 'flex',
			flexDirection: 'column',
			gap: space.md,
			backgroundColor: vars.bg.base,
			paddingBlock: 18,
			paddingInline: space.xl,
		},
		variants: {
			topBorder: {
				true: {
					borderTop: `1px solid ${vars.border.subtle}`,
				},
			},
		},
	},
	{ debugId: 'container' },
);

export const cta = style({
	display: 'flex',
	flexDirection: 'row',
	gap: 10,
	alignItems: 'center',
});

export const notice = style({ margin: space.lg });
