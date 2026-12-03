import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { borderRadius, space } from '#/styles/tokens.css';

export const button = style({
	gap: space.sm,
	justifyContent: 'space-between',
	border: `1px solid ${vars.border.subtle}`,
	borderRadius: borderRadius.full,
	backgroundColor: vars.bg.base,
	paddingBlock: space.sm,
	paddingInlineStart: space.lg,
	paddingInlineEnd: space.sm,
	width: '100%',
	textAlign: 'left',
});

export const editLabel = style({
	borderRadius: borderRadius.full,
	backgroundColor: vars.bg.muted,
	paddingBlock: 6,
	paddingInline: 10,
});
