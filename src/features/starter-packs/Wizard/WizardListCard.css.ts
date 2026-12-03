import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { space } from '#/styles/tokens.css';

export const row = style({
	boxSizing: 'border-box',
	display: 'flex',
	flexDirection: 'row',
	gap: space.md,
	alignItems: 'center',
	borderBottom: `1px solid ${vars.border.subtle}`,
	paddingBlock: space.md,
	paddingInline: space.lg,
	width: '100%',
});

export const checkboxRow = style({
	borderBottom: `1px solid ${vars.border.subtle}`,
});

export const textCol = style({
	display: 'flex',
	flex: 1,
	flexDirection: 'column',
	gap: space._2xs,
	minWidth: 0,
});
