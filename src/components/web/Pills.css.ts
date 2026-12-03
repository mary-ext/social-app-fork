import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { recipe } from '#/styles/recipe';

export const row = recipe(
	{
		base: {
			display: 'flex',
			flexDirection: 'row',
			flexWrap: 'wrap',
		},
		defaultVariants: { size: 'sm' },
		variants: {
			size: {
				lg: { gap: 5 },
				sm: { gap: 3 },
			},
		},
	},
	{ debugId: 'row' },
);

export const pill = recipe(
	{
		base: {
			boxSizing: 'border-box',
			display: 'flex',
			flexDirection: 'row',
			flexShrink: 0,
			alignItems: 'center',
			border: 'none',
			borderRadius: 999,
			background: 'none',
			minWidth: 0,
			maxWidth: '100%',
			color: vars.fg.secondary,
			cursor: 'pointer',
			selectors: {
				'&:focus-visible': { outline: `2px solid ${vars.border.focus}`, outlineOffset: 2 },
				[hover()]: { backgroundImage: `linear-gradient(${vars.bg.hover}, ${vars.bg.hover})` },
			},
		},
		defaultVariants: { bg: true, size: 'sm' },
		variants: {
			bg: {
				false: {},
				true: { backgroundColor: vars.bg.subtle },
			},
			size: {
				lg: { gap: 5, padding: 5 },
				sm: { gap: 3, padding: 3 },
			},
		},
	},
	{ debugId: 'pill' },
);

export const pillText = style({
	paddingRight: 3,
});

export const followsYou = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	borderRadius: 4,
	backgroundColor: vars.bg.muted,
	paddingBlock: 3,
	paddingInline: 6,
});
