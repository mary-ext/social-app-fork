import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { borderRadius, space } from '#/styles/tokens.css';

export const emptyContainer = style({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	paddingTop: space._2xl,
	paddingInline: space.xl,
});

export const emptyBox = style({
	boxSizing: 'border-box',
	maxWidth: 400,
	width: '100%',
	paddingBlock: space.md,
	paddingInline: space.lg,
	backgroundColor: vars.bg.subtle,
	border: `1px solid ${vars.border.subtle}`,
	borderRadius: borderRadius.sm,
});

export const info = style({
	display: 'flex',
	boxSizing: 'border-box',
	width: '100%',
	paddingBlock: space.md,
	paddingInline: space.xl,
	backgroundColor: vars.bg.subtle,
	borderBottom: `1px solid ${vars.border.subtle}`,
});
