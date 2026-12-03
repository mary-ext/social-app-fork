import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { borderRadius, iconSize, space } from '#/styles/tokens.css';

export const tabbedHeader = style({
	paddingBottom: space.md,
});

export const tabbedHeaderInner = style({
	paddingBottom: space.xs,
});

export const admonitionWrap = style({
	paddingBottom: space.lg,
	paddingInline: space.lg,
});

export const cardWrap = style({
	paddingBottom: space.lg,
	paddingInline: space.lg,
});

export const loadMoreWrap = style({
	borderTop: `1px solid ${vars.border.subtle}`,
});

export const loadMore = style({
	appearance: 'none',
	boxSizing: 'border-box',
	display: 'flex',
	flexDirection: 'row',
	gap: space.sm,
	alignItems: 'center',
	justifyContent: 'center',
	margin: 0,
	border: 'none',
	backgroundColor: vars.bg.base,
	paddingBlock: space.md,
	paddingInline: space.lg,
	width: '100%',
	color: 'inherit',
	cursor: 'pointer',
	selectors: {
		[hover()]: { backgroundImage: `linear-gradient(${vars.bg.hover}, ${vars.bg.hover})` },
	},
});

export const errorOuter = style({
	borderTop: `1px solid ${vars.border.subtle}`,
	paddingTop: space.md,
	paddingInline: space.md,
});

export const errorBox = style({
	display: 'flex',
	flexDirection: 'row',
	gap: space.md,
	borderRadius: borderRadius.sm,
	backgroundColor: vars.bg.subtle,
	padding: space.lg,
});

export const errorTextCol = style({
	display: 'flex',
	flex: 1,
	flexDirection: 'column',
	gap: space.sm,
	minWidth: 0,
});

export const errorDetail = style({
	fontStyle: 'italic',
});

export const previewSpacer = style({
	paddingTop: space._4xl,
	width: '100%',
});

export const previewHeader = style({
	paddingTop: space.xs,
});

export const previewHeaderText = style({
	display: 'flex',
	flex: 1,
	flexDirection: 'column',
	minWidth: 0,
});

export const previewFooter = style({
	borderTop: `1px solid ${vars.border.subtle}`,
	paddingTop: space._4xl,
	width: '100%',
});

export const bottomSpacer = style({
	height: 100,
});

export const chevronDownIcon = style({
	width: iconSize.sm,
	height: iconSize.sm,
	color: vars.fg.secondary,
});

export const circleInfoIcon = style({
	width: iconSize.lg,
	height: iconSize.lg,
	color: vars.negative.fg,
});
