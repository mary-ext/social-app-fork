import { createVar, fallbackVar, style } from '@vanilla-extract/css';

import * as indicator from '#/components/forms/Indicator.css';

import { vars } from '#/styles/contract.css';
import { PRESSING } from '#/styles/interaction';
import { fontSize, iconSize } from '#/styles/tokens.css';

export const iconColor = createVar();

export const minWidthVar = createVar();

export const maxWidthVar = createVar();

const hidden = {
	transform: 'scale(0.95)',
	opacity: 0,
};

export const popup = style({
	boxSizing: 'border-box',
	transformOrigin: 'var(--transform-origin)',
	transitionDuration: '150ms',
	transitionProperty: 'opacity, transform',
	transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
	outline: 0,
	border: `1px solid ${vars.border.subtle}`,
	borderRadius: 8,
	boxShadow: vars.shadow.md,
	backgroundColor: vars.bg.elevated,
	padding: 4,
	minWidth: fallbackVar(minWidthVar, 'auto'),
	maxWidth: 320,
	overflowY: 'auto',
	scrollPaddingBlock: 4,
	selectors: {
		'&[data-closed]': hidden,
	},
	'@starting-style': hidden,
});

export const item = style({
	vars: { [iconColor]: vars.fg.secondary },
	boxSizing: 'border-box',
	display: 'flex',
	gap: 16,
	alignItems: 'center',
	outline: 0,
	borderRadius: 4,
	paddingBlock: 8,
	paddingInline: 10,
	minHeight: 32,
	textDecoration: 'none',
	lineHeight: 1,
	color: vars.fg.primary,
	fontSize: fontSize.sm,
	fontWeight: 600,
	cursor: 'pointer',
	userSelect: 'none',
	selectors: {
		[`&[data-highlighted], ${PRESSING}`]: { backgroundColor: vars.bg.muted },
		'&[data-disabled]': {
			vars: { [iconColor]: vars.fg.subtle },
			color: vars.fg.subtle,
			cursor: 'default',
		},
	},
});

export const itemDestructive = style({
	vars: { [iconColor]: vars.negative.fg },
	color: vars.negative.fg,
});

export const itemText = style({
	flex: 1,
});

export const itemIcon = style({
	flexShrink: 0,
	marginLeft: -2,
	width: iconSize.lg,
	height: iconSize.lg,
	color: iconColor,
});

export const itemIconRight = style({
	marginRight: -2,
	marginLeft: 12,
});

export const groupLabel = style({
	boxSizing: 'border-box',
	paddingBlock: 8,
	paddingInline: 10,
	maxWidth: fallbackVar(maxWidthVar, 'none'),
	lineHeight: 1.3,
	color: vars.fg.subtle,
	fontSize: fontSize.sm,
	fontWeight: 600,
});

export const separator = style({
	flexShrink: 0,
	marginBlock: 4,
	border: 0,
	backgroundColor: vars.border.subtle,
	height: 1,
});

const indicatorBase = style({
	boxSizing: 'border-box',
	display: 'inline-flex',
	flexShrink: 0,
	alignItems: 'center',
	justifyContent: 'center',
	border: `1px solid ${vars.border.strong}`,
	width: 20,
	height: 20,
});

export const itemRadio = style([indicatorBase, { borderRadius: 999 }]);

export const itemRadioDot = style({
	borderRadius: 999,
	backgroundColor: vars.accent.solid,
	width: 14,
	height: 14,
});

export const itemCheckbox = style([
	indicatorBase,
	{
		borderRadius: 4,
		color: vars.accent.onSolid,
		selectors: {
			[`${item}[data-checked] &`]: {
				borderColor: vars.accent.solid,
				backgroundColor: vars.accent.solid,
			},
		},
	},
]);

export const itemCheckboxMark = style([indicator.checkIcon]);
