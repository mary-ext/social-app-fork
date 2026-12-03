import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { recipe } from '#/styles/recipe';

import { bubbleCorners } from './MessageItem.css';

export { bubbleCorners };

export const outer = style({
	width: '100%',
	minWidth: 280,
	maxWidth: 360,
});

/** tints the embed background by author, shared with the invite embed to keep the two in step. */
export const fromSelfBackground = {
	true: { background: vars.accent.subtle },
	false: { background: vars.bg.muted },
};

export const inner = recipe(
	{
		base: {
			overflow: 'hidden',
			border: 'none',
		},
		variants: {
			fromSelf: fromSelfBackground,
		},
	},
	{ debugId: 'messageItemEmbedInner' },
);
