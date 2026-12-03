import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { space } from '#/styles/tokens.css';

export const outer = style({
	boxSizing: 'border-box',
	display: 'flex',
	flexDirection: 'column',
	paddingTop: 12,
	paddingRight: 16,
	paddingLeft: 16,
	cursor: 'pointer',
	selectors: {
		[hover()]: {
			backgroundColor: vars.bg.hoverSubtle,
		},
	},
});

export const outerBorder = style({
	borderTopWidth: 1,
	borderTopStyle: 'solid',
	borderTopColor: vars.border.subtle,
});

export const metaSpacing = style({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	gap: space.lg,
	paddingBottom: 4,
});

export const repliedTo = style({
	paddingBottom: 4,
});
