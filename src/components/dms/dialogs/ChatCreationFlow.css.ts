import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { borderRadius, iconSize, space } from '#/styles/tokens.css';

import { row } from './MemberPicker.css';

const DIALOG_PADDING = space.lg;
const ROW_BLOCK_PADDING = space.sm;

export const staticList = style({
	paddingBlock: DIALOG_PADDING - ROW_BLOCK_PADDING,
});

export const staticRow = style({
	boxSizing: 'border-box',
	paddingBlock: ROW_BLOCK_PADDING,
	paddingInline: DIALOG_PADDING,
});

export const newGroupChat = style([
	row,
	{
		display: 'flex',
		gap: space.md,
		alignItems: 'center',
	},
]);

export const newGroupChatIcon = style({
	display: 'flex',
	flexShrink: 0,
	alignItems: 'center',
	justifyContent: 'center',
	borderRadius: borderRadius.full,
	backgroundColor: vars.bg.muted,
	width: 40,
	height: 40,
});

export const newGroupChatLabel = style({
	flexGrow: 1,
	minWidth: 0,
});

export const dimmed = style({
	opacity: 0.5,
});

export const groupNameSection = style({
	display: 'flex',
	flexDirection: 'column',
	gap: space.xs,
	paddingBottom: space.md,
	paddingInline: DIALOG_PADDING,
});

export const error = style({
	color: vars.negative.fg,
});

export const personGroupIcon = style({
	width: iconSize.lg,
	height: iconSize.lg,
	color: vars.fg.secondary,
});

export const chevronRightIcon = style({
	width: iconSize.sm,
	height: iconSize.sm,
	color: vars.fg.secondary,
});
