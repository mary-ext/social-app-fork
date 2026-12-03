import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { fontSize, space } from '#/styles/tokens.css';

const rowBase = style({
	display: 'flex',
	flexDirection: 'row',
	gap: space.sm,
	borderBottom: `1px solid ${vars.border.subtle}`,
	paddingBlock: space.md,
	paddingInline: space.lg,
});

export const skeletonRow = rowBase;

export const row = style([
	rowBase,
	{
		textDecoration: 'none',
		color: 'inherit',
		cursor: 'pointer',
		selectors: {
			[hover()]: {
				backgroundColor: vars.bg.subtle,
			},
		},
	},
]);

export const main = style({
	display: 'flex',
	flex: 1,
	flexDirection: 'column',
	gap: space._2xs,
	minWidth: 0,
});

export const rank = style({
	flexShrink: 0,
	width: `calc(${fontSize.md} * 2)`,
	fontVariantNumeric: 'tabular-nums',
});

export const metaRow = style({
	display: 'flex',
	flexDirection: 'row',
	gap: space.sm,
	alignItems: 'center',
	marginTop: space.xs,
});
