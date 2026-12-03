import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { iconSize, space } from '#/styles/tokens.css';

export const container = style({
	display: 'flex',
	flexDirection: 'column',
	flexGrow: 1,
	backgroundColor: vars.bg.base,
	paddingBlockStart: 100,
	paddingBlockEnd: 150,
	paddingInline: space.lg,
});

export const badgeWrap = style({
	display: 'flex',
	justifyContent: 'center',
	marginBottom: space.md,
});

export const badge = style({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	borderRadius: 9999,
	backgroundColor: vars.inverted.solid,
	width: 50,
	height: 50,
	color: vars.inverted.onSolid,
});

export const title = style({
	marginBottom: space.md,
	textAlign: 'center',
});

export const body = style({
	marginBottom: space.md,
	textAlign: 'center',
});

export const spacer = style({
	'@media': {
		'screen and (max-width: 799px)': { flexGrow: 1 },
	},
});

export const buttonRow = style({
	display: 'flex',
	flexDirection: 'row',
	gap: space.md,
	justifyContent: 'center',
	marginBlock: space.md,
});

export const pill = style({
	borderRadius: 9999,
});

export const learnMore = style({
	display: 'inline',
	border: 'none',
	background: 'none',
	padding: 0,
	font: 'inherit',
	cursor: 'pointer',
});

export const icon = style({
	width: iconSize.xl,
	height: iconSize.xl,
});
