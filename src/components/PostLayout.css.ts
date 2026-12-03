import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { recipe } from '#/styles/recipe';
import { space } from '#/styles/tokens.css';

import { OUTER_SPACE, REPLY_LINE_WIDTH } from './PostLayout.const';

export const frame = recipe(
	{
		base: {
			boxSizing: 'border-box',
			display: 'flex',
			position: 'relative',
			flexDirection: 'column',
			paddingInline: OUTER_SPACE,
		},
		variants: {
			hoverable: {
				true: {
					cursor: 'pointer',
					selectors: {
						[hover()]: {
							backgroundColor: vars.bg.hoverSubtle,
						},
					},
				},
			},
			rootPad: { true: { paddingTop: space.lg } },
			topBorder: {
				true: {
					borderTopWidth: 1,
					borderTopStyle: 'solid',
					borderTopColor: vars.border.subtle,
				},
			},
		},
	},
	{ debugId: 'frame' },
);

export const row = recipe(
	{
		base: {
			boxSizing: 'border-box',
			display: 'flex',
			position: 'relative',
			flexDirection: 'row',
			gap: space.md,
		},
		variants: {
			withHeader: {
				true: {
					display: 'grid',
					gridTemplateColumns: 'auto minmax(0, 1fr)',
					rowGap: 0,
				},
			},
		},
	},
	{ debugId: 'row' },
);

export const avatarColumn = style({
	boxSizing: 'border-box',
	display: 'flex',
	flexDirection: 'column',
	flexShrink: 0,
	alignItems: 'center',
});

export const content = style({
	boxSizing: 'border-box',
	display: 'flex',
	flex: 1,
	flexDirection: 'column',
	paddingBottom: space.md,
	minWidth: 0,
});

export const spine = style({
	flexGrow: 1,
	marginInline: 'auto',
	backgroundColor: vars.border.thread,
	width: REPLY_LINE_WIDTH,
});
