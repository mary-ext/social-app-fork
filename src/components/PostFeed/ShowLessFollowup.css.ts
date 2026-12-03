import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { recipe } from '#/styles/recipe';
import { borderRadius, iconSize, space } from '#/styles/tokens.css';

export const root = recipe(
	{
		base: {
			backgroundColor: vars.bg.subtle,
			padding: space.sm,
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

export const card = style({
	display: 'flex',
	flexDirection: 'row',
	gap: space.sm,
	border: `1px solid ${vars.border.subtle}`,
	borderRadius: borderRadius.sm,
	backgroundColor: vars.bg.base,
	padding: space.md,
});

export const icon = style({
	width: iconSize.md,
	height: iconSize.md,
	color: vars.fg.muted,
	margin: (20 - 18) / 2,
});

export const text = style({
	flex: 1,
	minWidth: 0,
});
