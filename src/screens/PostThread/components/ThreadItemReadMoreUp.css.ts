import { style } from '@vanilla-extract/css';

import { LINEAR_AVI_WIDTH, OUTER_SPACE, REPLY_LINE_WIDTH } from '#/screens/PostThread/const';

import { vars } from '#/styles/contract.css';
import { hoverWithin } from '#/styles/interaction';
import { iconSize, space } from '#/styles/tokens.css';

export const rowTop = style({
	alignItems: 'center',
});

export const iconColumn = style({
	width: LINEAR_AVI_WIDTH,
});

export const lineStub = style({
	backgroundColor: vars.border.default,
	width: REPLY_LINE_WIDTH,
	height: OUTER_SPACE / 2,
});

export const link = style({
	display: 'flex',
	flexDirection: 'column',
	gap: space.xs,
	paddingTop: OUTER_SPACE,
	paddingRight: OUTER_SPACE,
	paddingLeft: OUTER_SPACE,
	textDecorationLine: 'none',
});

export const icon = style({
	width: iconSize.lg,
	height: iconSize.lg,
	color: vars.fg.secondary,
	selectors: {
		[hoverWithin(link)]: {
			color: vars.fg.primary,
		},
		[`${link}:focus-visible &`]: {
			color: vars.fg.primary,
		},
	},
});

export const text = style({
	selectors: {
		[hoverWithin(link)]: {
			textDecorationLine: 'underline',
		},
		[`${link}:focus-visible &`]: {
			textDecorationLine: 'underline',
		},
	},
});
