import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { recipe } from '#/styles/recipe';
import { borderRadius, space } from '#/styles/tokens.css';

export const link = recipe(
	{
		base: {
			display: 'flex',
			flexDirection: 'column',
			textDecoration: 'none',
			color: 'inherit',
		},
		variants: {
			interactive: {
				true: { cursor: 'pointer' },
			},
		},
	},
	{ debugId: 'link' },
);

export const defaultRow = recipe(
	{
		base: {
			paddingBlock: space.md,
			paddingInline: space.lg,
			selectors: {
				[hover()]: { backgroundColor: vars.bg.subtle },
			},
		},
		defaultVariants: { topBorder: true },
		variants: {
			topBorder: {
				true: {
					borderTopWidth: 1,
					borderTopStyle: 'solid',
					borderTopColor: vars.border.subtle,
				},
			},
		},
	},
	{ debugId: 'defaultRow' },
);

export const outer = style({
	display: 'flex',
	flexDirection: 'column',
	gap: space.md,
});

export const embedCard = style({
	borderWidth: 1,
	borderStyle: 'solid',
	borderRadius: borderRadius.sm,
	borderColor: vars.border.subtle,
	backgroundColor: vars.bg.base,
	padding: space.md,
});

export const header = style({
	display: 'flex',
	flexDirection: 'row',
	gap: space.md,
	alignItems: 'center',
});

export const titleColumn = style({
	display: 'flex',
	flex: 1,
	flexDirection: 'column',
	minWidth: 0,
});

export const saveButtonPlaceholder = style({
	flexShrink: 0,
	alignSelf: 'center',
	borderRadius: borderRadius.full,
	backgroundColor: vars.bg.muted,
	width: 97,
	height: 33,
});

export const loadingRow = recipe(
	{
		base: {
			paddingBlock: space.md,
			paddingInline: space.lg,
		},
		variants: {
			topBorder: {
				true: {
					borderTopWidth: 1,
					borderTopStyle: 'solid',
					borderTopColor: vars.border.subtle,
				},
			},
		},
	},
	{ debugId: 'loadingRow' },
);
