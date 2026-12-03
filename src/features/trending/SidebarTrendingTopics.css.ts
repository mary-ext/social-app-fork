import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hoverWithin } from '#/styles/interaction';
import { borderRadius, iconSize, space } from '#/styles/tokens.css';

export const card = style({
	display: 'flex',
	flexDirection: 'column',
	borderWidth: 1,
	borderStyle: 'solid',
	borderRadius: borderRadius.md,
	borderColor: vars.border.subtle,
	padding: space.lg,
});

export const header = style({
	display: 'flex',
	gap: space.xs,
	alignItems: 'center',
	paddingBottom: space.md,
});

export const title = style({
	flex: 1,
	minWidth: 0,
});

export const optionsButton = style({
	marginTop: -6,
	marginRight: -6,
});

export const body = style({
	display: 'flex',
	flexDirection: 'column',
	gap: space.xs,
});

export const index = style({
	flexShrink: 0,
	minWidth: 16,
	color: vars.fg.subtle,
});

export const topicLink = style({
	display: 'flex',
	gap: space.xs,
	alignItems: 'flex-start',
	textDecoration: 'none',
});

export const topicName = style({
	flex: 1,
	minWidth: 0,
	color: vars.fg.secondary,
	selectors: {
		[hoverWithin(topicLink)]: {
			textDecoration: 'underline',
			color: vars.fg.primary,
		},
	},
});

export const trendingIcon = style({
	width: iconSize.sm,
	height: iconSize.sm,
	color: vars.fg.primary,
});
