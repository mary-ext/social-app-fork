import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { iconSize, space } from '#/styles/tokens.css';

// support-button green kept dark across themes for white text
const SUPPORT_BG = 'light-dark(#04904A, #049F52)';
const SUPPORT_BG_HOVER = 'light-dark(#036D38, #038142)';

export const providerNote = style({
	display: 'flex',
	flexDirection: 'row',
	gap: space.xs,
	alignItems: 'flex-start',
	color: vars.positive.fg,
});

export const providerNoteLogo = style({
	flexShrink: 0,
	marginTop: 2,
	width: iconSize.xs,
	height: iconSize.xs,
});

export const providerNoteText = style({
	flex: 1,
	color: 'inherit',
});

export const supportSave = style({
	backgroundColor: SUPPORT_BG,
	selectors: {
		[hover(':not(:disabled)')]: { backgroundColor: SUPPORT_BG_HOVER },
	},
});
