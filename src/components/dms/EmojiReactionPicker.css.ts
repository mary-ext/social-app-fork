import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { emojiFontFamily, iconSize } from '#/styles/tokens.css';

export const trigger = style({
	appearance: 'none',
	display: 'inline-flex',
	alignItems: 'center',
	justifyContent: 'center',
	transitionDuration: '100ms',
	transitionProperty: 'opacity',
	border: 'none',
	borderRadius: 999,
	background: 'transparent',
	padding: 4,
	cursor: 'pointer',
	selectors: {
		[hover()]: { backgroundColor: vars.bg.hover },
	},
});

const hidden = {
	transform: 'scale(0.95)',
	opacity: 0,
};

export const popup = style({
	transformOrigin: 'var(--transform-origin)',
	transitionDuration: '150ms',
	transitionProperty: 'opacity, transform',
	transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
	outline: 0,
	selectors: {
		'&[data-closed]': hidden,
	},
	'@starting-style': hidden,
});

export const quickRow = style({
	display: 'flex',
	gap: 4,
	alignItems: 'center',
	border: `1px solid ${vars.border.subtle}`,
	borderRadius: 999,
	boxShadow: vars.shadow.lg,
	backgroundColor: vars.bg.elevated,
	padding: 6,
});

export const reaction = style({
	appearance: 'none',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	transitionDuration: '100ms',
	transitionProperty: 'transform',
	border: '1px solid transparent',
	borderRadius: 999,
	background: 'transparent',
	width: 34,
	height: 34,
	cursor: 'pointer',
	selectors: {
		[hover()]: { transform: 'scale(1.1)' },
		'&:focus-visible': { outline: 'none', borderColor: vars.border.focus },
	},
});

export const reactionSelected = style({
	backgroundColor: vars.bg.mutedHover,
});

export const reactionDisabled = style({
	opacity: 0.7,
	selectors: {
		[hover()]: { transform: 'none' },
	},
});

export const reactionGlyph = style({
	lineHeight: 1,
	fontFamily: emojiFontFamily,
	fontSize: 28,
});

export const expandButton = style({
	appearance: 'none',
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	border: '1px solid transparent',
	borderRadius: 999,
	backgroundColor: vars.bg.muted,
	width: 34,
	height: 34,
	color: vars.fg.secondary,
	cursor: 'pointer',
	selectors: {
		[hover()]: { backgroundColor: vars.bg.mutedHover },
		'&:focus-visible': { outline: 'none', borderColor: vars.border.focus },
	},
});

export const plusIcon = style({
	width: iconSize.lg,
	height: iconSize.lg,
});

export const triggerIcon = style({
	width: iconSize.lg,
	height: iconSize.lg,
	color: vars.fg.secondary,
});
