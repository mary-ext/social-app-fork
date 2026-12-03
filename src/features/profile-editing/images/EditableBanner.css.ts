import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';

export const trigger = style({
	display: 'block',
	position: 'relative',
	outline: 0,
	border: 0,
	backgroundColor: vars.bg.subtle,
	padding: 0,
	width: '100%',
	height: 150,
	cursor: 'pointer',
	selectors: {
		'&:focus-visible': { outline: `2px solid ${vars.border.focus}`, outlineOffset: -2 },
	},
});

export const image = style({
	display: 'block',
	width: '100%',
	height: 150,
	objectFit: 'cover',
});

export const editBadge = style({
	boxSizing: 'border-box',
	display: 'flex',
	position: 'absolute',
	right: 24,
	bottom: 8,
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
