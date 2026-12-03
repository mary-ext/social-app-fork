import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hoverWithin } from '#/styles/interaction';
import { staticColors } from '#/styles/static';
import { iconSize, space } from '#/styles/tokens.css';

import { control } from '../editor/post-overlays.css';
import { AVATAR_SIZE, RAIL_WIDTH } from '../shared/layout';

export const root = style({
	boxSizing: 'border-box',
	display: 'flex',
	position: 'absolute',
	top: 0,
	bottom: 0,
	left: 0,
	paddingLeft: space.lg,
	paddingRight: space.md,
	width: RAIL_WIDTH,
	flexDirection: 'column',
	alignItems: 'center',
	gap: space.xs,
});

export const handle = style([
	control,
	{
		display: 'block',
		position: 'relative',
		flexShrink: 0,
		border: 'none',
		borderRadius: '50%',
		background: 'none',
		padding: 0,
		width: AVATAR_SIZE,
		height: AVATAR_SIZE,
		cursor: 'grab',
		selectors: {
			'&:active': { cursor: 'grabbing' },
			'&:focus-visible': { outline: `2px solid ${vars.border.focus}`, outlineOffset: 2 },
		},
	},
]);

export const handleOverlay = style({
	display: 'grid',
	position: 'absolute',
	inset: 0,
	placeItems: 'center',
	borderRadius: '50%',
	backgroundColor: 'rgba(0, 0, 0, 0.55)',
	opacity: 0,
	transition: 'opacity 100ms',
	color: staticColors.white,
	selectors: {
		[hoverWithin(handle)]: { opacity: 1 },
		[`${handle}:focus-visible &, ${handle}[data-popup-open] &`]: { opacity: 1 },
	},
});

export const handleIcon = style({
	width: iconSize.lg,
	height: iconSize.lg,
});

export const line = style({
	flexGrow: 1,
	marginBottom: space.xs,
	backgroundColor: vars.border.thread,
	width: 2,
});
