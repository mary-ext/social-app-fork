import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { PRESSING } from '#/styles/interaction';
import { layered } from '#/styles/layers';
import { components } from '#/styles/layers.css';
import { recipe } from '#/styles/recipe';
import { fontSize, iconSize, space } from '#/styles/tokens.css';

export const trigger = style(
	layered(components, {
		boxSizing: 'border-box',
		display: 'flex',
		gap: 8,
		alignItems: 'center',
		justifyContent: 'space-between',
		outline: 0,
		border: `1px solid ${vars.bg.muted}`,
		borderRadius: 10,
		backgroundColor: vars.bg.muted,
		paddingBlock: 8,
		paddingInline: 12,
		width: '100%',
		maxWidth: 400,
		color: vars.fg.primary,
		fontSize: fontSize.sm,
		cursor: 'pointer',
		selectors: {
			'&:focus-visible': { borderColor: vars.border.focus },
			'&[data-popup-open]': { borderColor: vars.border.focus },
			'&[aria-invalid="true"]': { borderColor: vars.negative.solid },
		},
	}),
);

export const value = style(
	layered(components, {
		overflow: 'hidden',
		textAlign: 'left',
		textOverflow: 'ellipsis',
		whiteSpace: 'nowrap',
	}),
);

export const icon = style(
	layered(components, {
		display: 'flex',
		flexShrink: 0,
		alignItems: 'center',
		height: 20,
		color: vars.fg.primary,
	}),
);

export const positioner = recipe(
	{
		base: {},
		defaultVariants: {
			matchTriggerWidth: true,
		},
		variants: {
			matchTriggerWidth: {
				true: {
					minWidth: 'anchor-size(width)',
				},
				false: {},
			},
		},
	},
	{ debugId: 'positioner', layer: components },
);

const hidden = {
	transform: 'scale(0.95)',
	opacity: 0,
};

export const popup = style(
	layered(components, {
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
		padding: space.xs,
		overflowY: 'auto',
		scrollPaddingBlock: space.xs,
		selectors: {
			'&[data-closed]': hidden,
		},
		'@starting-style': hidden,
	}),
);

const ITEM_LINE_HEIGHT = 20;
const ITEM_ICON_SIZE = 16;
const ITEM_BLOCK_PADDING = 5;
const ITEM_INLINE_PADDING = 8;

export const item = style(
	layered(components, {
		display: 'flex',
		position: 'relative',
		transitionDuration: '100ms',
		transitionProperty: 'background-color, color',
		outline: 0,
		borderRadius: 4,
		paddingRight: ITEM_INLINE_PADDING,
		paddingLeft: ITEM_ICON_SIZE + ITEM_INLINE_PADDING * 2,
		paddingBlock: ITEM_BLOCK_PADDING,
		lineHeight: `${ITEM_LINE_HEIGHT}px`,
		color: vars.fg.primary,
		fontSize: fontSize.md_sub,
		cursor: 'pointer',
		userSelect: 'none',
		selectors: {
			[`&[data-highlighted], ${PRESSING}`]: { backgroundColor: vars.bg.muted },
			'&[data-selected]': { fontWeight: 600 },
		},
	}),
);

export const indicator = style(
	layered(components, {
		position: 'absolute',
		top: ITEM_BLOCK_PADDING + (ITEM_LINE_HEIGHT - ITEM_ICON_SIZE) / 2,
		left: 8,
		color: vars.accent.fg,
	}),
);

export const chevronIcon = style({
	width: iconSize.xs,
	height: iconSize.xs,
});

export const checkIcon = style({
	width: iconSize.sm,
	height: iconSize.sm,
});
