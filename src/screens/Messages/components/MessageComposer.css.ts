import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { withAlpha } from '#/styles/functions';
import { hover } from '#/styles/interaction';
import { recipe } from '#/styles/recipe';
import { borderRadius, iconSize, space } from '#/styles/tokens.css';

const MIN_HEIGHT = 40;

export const container = style({
	paddingInline: space.lg,
	paddingBottom: `calc(${space.lg}px + env(safe-area-inset-bottom, 0px))`,
	backgroundImage: `linear-gradient(to bottom, transparent, ${withAlpha(vars.bg.base, '80%')} 80%, ${vars.bg.base})`,
});

export const row = style({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'flex-end',
	gap: space.sm,
	width: '100%',
});

export const inputBox = style({
	position: 'relative',
	flex: 1,
	minHeight: MIN_HEIGHT,
	borderRadius: borderRadius.xl,
	background: vars.bg.muted,
});

export const inputInner = style({
	// anchors the absolutely-positioned emoji button to the input row, not the whole box (which also
	// holds the staged reply/embed preview above it).
	position: 'relative',
	flex: 1,
});

export const submit = recipe(
	{
		base: {
			appearance: 'none',
			display: 'inline-flex',
			alignItems: 'center',
			justifyContent: 'center',
			width: MIN_HEIGHT,
			height: MIN_HEIGHT,
			border: 'none',
			borderRadius: borderRadius.full,
		},
		variants: {
			disabled: {
				true: { background: vars.bg.mutedHover, cursor: 'default' },
				false: { background: vars.accent.solid, cursor: 'pointer' },
			},
		},
	},
	{ debugId: 'messageComposerSubmit' },
);

export const emojiButton = style({
	appearance: 'none',
	display: 'inline-flex',
	position: 'absolute',
	top: 10,
	right: 10,
	alignItems: 'center',
	justifyContent: 'center',
	zIndex: 30,
	border: 'none',
	borderRadius: 999,
	background: 'transparent',
	padding: 0,
	width: 20,
	height: 20,
	color: vars.fg.primary,
	cursor: 'pointer',
	selectors: {
		[hover()]: { color: vars.accent.solid },
		'&:focus-visible': { color: vars.accent.solid },
		'&[data-popup-open]': { color: vars.accent.solid },
	},
});

export const editor = style({
	flex: 1,
});

export const sendIcon = style({
	width: iconSize.lg,
	height: iconSize.lg,
	color: vars.accent.onSolid,
	marginBottom: 2,
});

export const emojiSmileIcon = style({
	width: iconSize.lg,
	height: iconSize.lg,
});
