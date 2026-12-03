import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { borderRadius, monoFontFamily, space } from '#/styles/tokens.css';

export const row = style({
	borderTop: `1px solid ${vars.border.subtle}`,
});

export const rowBody = style({
	display: 'flex',
	flexDirection: 'column',
	flex: 1,
	gap: space.xs,
	minWidth: 0,
});

export const did = style({
	fontFamily: monoFontFamily,
	wordBreak: 'break-all',
});

export const metadataDid = style([
	did,
	{
		flex: '1 1 0',
		marginInlineStart: 'auto',
		minWidth: 0,
		textAlign: 'right',
	},
]);

export const issues = style({
	display: 'flex',
	flexWrap: 'wrap',
	alignItems: 'center',
	columnGap: space.sm,
	rowGap: space.xs,
});

export const issuePill = style({
	border: `1px solid ${vars.border.subtle}`,
	borderRadius: borderRadius.full,
	backgroundColor: vars.bg.subtle,
	paddingBlock: space._2xs,
	paddingInline: space.sm,
});
