import { style, styleVariants } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { recipe } from '#/styles/recipe';
import { iconSize } from '#/styles/tokens.css';

export const outer = recipe(
	{
		base: {
			boxSizing: 'border-box',
			borderWidth: 1,
			borderStyle: 'solid',
			borderRadius: 8,
			backgroundColor: vars.bg.base,
			padding: 12,
		},
		defaultVariants: { type: 'info' },
		variants: {
			type: {
				apology: { borderColor: vars.border.strong },
				error: { borderColor: vars.negative.solid },
				info: { borderColor: vars.border.strong },
				tip: { borderColor: vars.accent.solid },
				warning: { borderColor: vars.warning.solid },
			},
		},
	},
	{ debugId: 'outer' },
);

export const row = style({
	display: 'flex',
	flexDirection: 'row',
	gap: 8,
	alignItems: 'flex-start',
});

const iconBase = style({
	flexShrink: 0,
	width: iconSize.lg,
	height: iconSize.lg,
});

export const iconWrap = styleVariants(
	{
		apology: vars.fg.secondary,
		error: vars.negative.solid,
		info: vars.fg.secondary,
		tip: vars.accent.solid,
		warning: vars.warning.solid,
	},
	(color) => [iconBase, { color }],
);

export const content = style({
	display: 'flex',
	flex: 1,
	flexDirection: 'column',
	gap: 8,
	justifyContent: 'center',
	paddingRight: 12,
	minHeight: 20,
});
