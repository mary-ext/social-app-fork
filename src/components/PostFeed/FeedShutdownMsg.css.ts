import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { recipe } from '#/styles/recipe';
import { space } from '#/styles/tokens.css';

export const root = recipe(
	{
		base: {
			display: 'flex',
			flexDirection: 'column',
			gap: space.xl,
			paddingBlock: space._3xl,
			paddingInline: space._2xl,
		},
		variants: {
			topBorder: {
				true: {
					borderTop: `1px solid ${vars.border.subtle}`,
				},
			},
		},
	},
	{ debugId: 'root' },
);

export const buttons = style({
	display: 'flex',
	flexDirection: 'row',
	gap: space.sm,
	justifyContent: 'center',
});
