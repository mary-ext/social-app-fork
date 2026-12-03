import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { recipe } from '#/styles/recipe';
import { iconSize, space } from '#/styles/tokens.css';

export const savedFeedRow = style({
	flex: 1,
	borderBottomWidth: 1,
	borderBottomStyle: 'solid',
	borderBottomColor: vars.border.subtle,
	paddingBlock: space.md,
	paddingInline: space.lg,
	selectors: {
		[hover()]: { backgroundColor: vars.bg.subtle },
	},
});

export const plainRow = style({
	borderBottomWidth: 1,
	borderBottomStyle: 'solid',
	borderBottomColor: vars.border.subtle,
	paddingBlock: space.md,
	paddingInline: space.lg,
});

export const borderedSection = style({
	borderBottomWidth: 1,
	borderBottomStyle: 'solid',
	borderBottomColor: vars.border.subtle,
});

export const sectionHeader = recipe(
	{
		base: {
			display: 'flex',
			flexDirection: 'row',
			gap: space.sm,
			alignItems: 'center',
			paddingTop: space._2xl,
			paddingBottom: space.md,
			paddingInline: space.lg,
		},
		defaultVariants: { bottomBorder: false, first: false },
		variants: {
			bottomBorder: {
				true: { borderBottom: `1px solid ${vars.border.subtle}` },
			},
			first: {
				true: { paddingTop: space.lg },
			},
		},
	},
	{ debugId: 'sectionHeader' },
);

export const sectionHeaderIcon = style({
	flexShrink: 0,
	marginLeft: -2,
	color: vars.accent.solid,
	width: iconSize.lg,
	height: iconSize.lg,
});

export const sectionHeaderTitle = style({
	flex: 1,
	minWidth: 0,
});

export const followingIcon = style({
	display: 'flex',
	flexShrink: 0,
	alignItems: 'center',
	justifyContent: 'center',
	borderRadius: 3,
	backgroundColor: vars.accent.solid,
	width: 28,
	height: 28,
});

export const searchWrapper = style({
	paddingBottom: space.xs,
	paddingInline: space.lg,
	scrollMarginTop: 56,
});

export const noResults = style({
	paddingBottom: space._5xl,
	paddingBlock: 10,
	paddingInline: space.lg,
});

export const filterTimelineIcon = style({
	width: iconSize.md,
	height: iconSize.md,
	color: vars.accent.onSolid,
});

export const chevronRightIcon = style({
	width: iconSize.sm,
	height: iconSize.sm,
	color: vars.fg.subtle,
});

export const error = style({ margin: space.lg });
