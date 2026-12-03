import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { recipe } from '#/styles/recipe';
import { borderRadius, space } from '#/styles/tokens.css';

export const borderedSection = style({
	borderBottom: `1px solid ${vars.border.subtle}`,
});

export const sectionHeader = style({
	display: 'flex',
	borderBottom: `1px solid ${vars.border.subtle}`,
	paddingTop: space._2xl,
	paddingBottom: space.md,
	paddingInline: space.lg,
});

export const about = style({
	paddingBlock: space.xl,
	paddingInline: space.lg,
});

export const emptyDropZone = recipe(
	{
		base: {
			transition: 'background-color 0.15s, border-color 0.15s',
			margin: space.lg,
			border: `2px dashed ${vars.border.default}`,
			borderRadius: borderRadius.md,
		},
		variants: {
			active: {
				true: {
					borderColor: vars.accent.solid,
					backgroundColor: vars.accent.subtle,
				},
			},
		},
	},
	{ debugId: 'emptyDropZone' },
);
