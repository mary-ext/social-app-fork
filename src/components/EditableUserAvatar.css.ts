import { createVar, style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';

export const sizeVar = createVar();
export const radiusVar = createVar();

export const trigger = style({
	display: 'block',
	position: 'relative',
	outline: 0,
	border: 0,
	borderRadius: radiusVar,
	background: 'transparent',
	padding: 0,
	width: sizeVar,
	height: sizeVar,
	cursor: 'pointer',
	selectors: {
		'&:focus-visible': { outline: `2px solid ${vars.border.focus}`, outlineOffset: 2 },
	},
});

export const editBadge = style({
	boxSizing: 'border-box',
	display: 'flex',
	position: 'absolute',
	right: 0,
	bottom: 0,
	alignItems: 'center',
	justifyContent: 'center',
	border: `1px solid ${vars.border.subtle}`,
	borderRadius: 12,
	backgroundColor: vars.bg.subtle,
	width: 24,
	height: 24,
	color: vars.fg.primary,
});

export const cameraFilledIcon = style({
	width: 14,
	height: 14,
});
