import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { recipe } from '#/styles/recipe';
import { borderRadius, fontSize, space } from '#/styles/tokens.css';

export const root = style({
	display: 'grid',
	gridTemplateColumns: 'repeat(7, 1fr)',
	paddingBlock: 4,
	paddingInline: 8,
});

const navButton = style({
	justifySelf: 'center',
	marginBottom: space.xs,
});

export const navPrevious = style([navButton, { gridColumnStart: 1 }]);

export const navNext = style([navButton, { gridColumnEnd: -1 }]);

export const month = style({
	gridColumn: '2 / -2',
	alignSelf: 'center',
	textAlign: 'center',
	color: vars.fg.primary,
});

export const weekdays = style({
	display: 'contents',
});

export const weekday = style({
	paddingBlock: 4,
	textAlign: 'center',
	fontSize: fontSize.xs,
});

export const week = style({
	display: 'contents',
});

export const day = recipe(
	{
		base: {
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			justifySelf: 'center',
			outline: 'none',
			borderRadius: borderRadius.full,
			width: 36,
			height: 36,
			cursor: 'default',
			userSelect: 'none',
			selectors: {
				'&[data-highlighted]': { backgroundColor: vars.bg.hover },
				'&[data-disabled]': { pointerEvents: 'none' },
			},
		},
		variants: {
			selected: {
				true: {
					backgroundColor: vars.accent.solid,
					selectors: {
						'&[data-highlighted]': { backgroundColor: vars.accent.solidHover },
					},
				},
			},
			today: {
				true: {
					boxShadow: `inset 0 0 0 1px ${vars.border.strong}`,
				},
			},
		},
	},
	{ debugId: 'day' },
);
