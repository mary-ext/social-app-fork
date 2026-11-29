import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { borderRadius, emojiFontFamily, fontSize, space } from '#/styles/tokens.css';

export const popup = style({
	boxSizing: 'border-box',
	border: `1px solid ${vars.palette.contrast_100}`,
	borderRadius: borderRadius.md,
	boxShadow: vars.shadow.lg,
	backgroundColor: vars.palette.contrast_0,
	padding: space.xs,
	width: 320,
	overflowX: 'hidden',
	overflowY: 'auto',
	scrollPaddingBlock: space.xs,
});

export const row = style({
	boxSizing: 'border-box',
	display: 'flex',
	gap: space.sm,
	outline: 'none',
	borderRadius: borderRadius.sm,
	backgroundColor: 'transparent',
	paddingBlock: 8,
	paddingInline: space.sm,
	width: '100%',
	textAlign: 'start',
	color: vars.palette.contrast_1000,
	cursor: 'default',
	userSelect: 'none',
	selectors: {
		'&[data-highlighted]': { backgroundColor: vars.palette.contrast_25 },
	},
});

export const avatar = style({
	marginBlock: (40 - 36) / 2,
});

export const text = style({
	display: 'flex',
	flex: 1,
	flexDirection: 'column',
	minWidth: 0,
});

export const emojiGlyph = style({
	lineHeight: 1.15,
	fontFamily: emojiFontFamily,
	fontSize: fontSize.xl,
});

export const emojiName = style({
	minWidth: 0,
});
