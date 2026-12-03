import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { space } from '#/styles/tokens.css';

const row = style({
	display: 'flex',
	flexDirection: 'column',
	gap: space.md,
	paddingBlock: space.sm,
	paddingInline: space.lg,
});

export const memberRow = style([
	row,
	{
		selectors: {
			'&:focus-visible': {
				outline: `2px solid ${vars.border.focus}`,
				outlineOffset: -2,
				backgroundColor: vars.bg.subtle,
			},
			[hover()]: { backgroundColor: vars.bg.subtle },
		},
	},
]);

export const placeholderRow = style([row]);

export const header = style({
	display: 'flex',
	gap: space.md,
	alignItems: 'start',
});

export const nameColumn = style({
	display: 'flex',
	flex: 1,
	flexDirection: 'column',
	minWidth: 0,
});

export const joinedReason = style({
	paddingTop: space.xs,
});

export const menuButton = style({
	marginBlock: -6.5,
	marginInline: -8,
});
