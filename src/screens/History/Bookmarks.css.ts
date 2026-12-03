import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { recipe } from '#/styles/recipe';
import { iconSize, space } from '#/styles/tokens.css';

export const notFoundRow = recipe(
	{
		base: {
			boxSizing: 'border-box',
			display: 'flex',
			flexDirection: 'row',
			gap: space.lg,
			alignItems: 'flex-start',
			paddingBlock: space.md,
			paddingInline: space.lg,
		},
		variants: {
			topBorder: {
				true: {
					borderTopWidth: 1,
					borderTopStyle: 'solid',
					borderTopColor: vars.border.subtle,
				},
			},
		},
	},
	{ debugId: 'notFoundRow' },
);

export const deletedAvatar = style({
	display: 'flex',
	flexShrink: 0,
	alignItems: 'center',
	justifyContent: 'center',
	borderRadius: '50%',
	backgroundColor: vars.bg.muted,
	width: 36,
	height: 36,
});

export const deletedMessage = style({
	fontStyle: 'italic',
});

export const questionIcon = style({
	width: iconSize.xl,
	height: iconSize.xl,
	color: vars.fg.subtle,
});
