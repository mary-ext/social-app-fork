import { createVar, fallbackVar, styleVariants } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { components } from '#/styles/layers.css';
import { recipe } from '#/styles/recipe';
import { roundToPx } from '#/styles/round';
import { staticColors } from '#/styles/static';
import { fontSize, fontWeight, iconSize, lineHeight } from '#/styles/tokens.css';

const HOVER = hover(':not(:disabled)');

export const SCRIM_BACKGROUND = 'rgba(0, 0, 0, 0.5)';

/** round button dimensions in pixels, by size. */
export const ROUND_SIZE = { large: 44, small: 33, tiny: 25 };

/** per-button override for `secondary_inverted` idle background. */
export const invertedBgVar = createVar();

/** per-button override for `secondary_inverted` hover background. */
export const invertedHoverBgVar = createVar();

/** per-button override for `secondary_inverted` foreground. */
export const invertedFgVar = createVar();

const fontSizeVar = createVar();
const fontSizeScale = fallbackVar(fontSizeVar, fontSize.md_sub);

export const button = recipe(
	{
		base: {
			appearance: 'none',
			boxSizing: 'border-box',
			display: 'inline-flex',
			alignItems: 'center',
			justifyContent: 'center',
			transitionDuration: '100ms',
			transitionProperty: 'background-color, color, border-color',
			transitionTimingFunction: 'cubic-bezier(0.17, 0.73, 0.14, 1)',
			margin: 0,
			border: 'none',
			borderRadius: 999,
			textDecoration: 'none',
			lineHeight: roundToPx(`calc(${fontSizeScale} * ${lineHeight.snug})`),
			whiteSpace: 'nowrap',
			color: 'inherit',
			fontFamily: 'inherit',
			fontSize: fontSizeScale,
			fontWeight: fontWeight.medium,
			cursor: 'pointer',
			selectors: {
				'&:disabled': { opacity: 0.5, cursor: 'default' },
				'&:focus-visible': { outline: `2px solid ${vars.border.focus}`, outlineOffset: 2 },
			},
		},
		defaultVariants: { color: 'primary', shape: 'default', size: 'small', variant: 'solid' },
		variants: {
			color: {
				negative: {},
				negative_subtle: {},
				primary: {},
				primary_subtle: {},
				secondary: {},
				secondary_inverted: {},
			},
			shape: { default: {}, rectangular: {}, round: {} },
			size: {
				large: { vars: { [fontSizeVar]: fontSize.md }, gap: 6, paddingBlock: 12, paddingInline: 24 },
				small: { vars: { [fontSizeVar]: fontSize.md_sub }, gap: 5, paddingBlock: 8, paddingInline: 14 },
				tiny: { vars: { [fontSizeVar]: fontSize.xs }, gap: 3, paddingBlock: 5, paddingInline: 10 },
			},
			variant: {
				bare: { backgroundColor: 'transparent', color: 'inherit' },
				ghost: {},
				outline: {},
				// translucent dark treatment for buttons floating over media (banners, images)
				scrim: {
					backgroundColor: SCRIM_BACKGROUND,
					color: staticColors.white,
					selectors: { [HOVER]: { backgroundColor: 'rgba(0, 0, 0, 0.75)' } },
				},
				solid: {},
			},
		},
		compoundVariants: [
			{
				color: 'negative',
				variant: 'solid',
				style: {
					backgroundColor: vars.negative.solid,
					color: vars.negative.onSolid,
					selectors: {
						[HOVER]: { backgroundColor: vars.negative.solidHover },
					},
				},
			},
			{
				color: 'primary',
				variant: 'solid',
				style: {
					backgroundColor: vars.accent.solid,
					color: vars.accent.onSolid,
					selectors: {
						[HOVER]: { backgroundColor: vars.accent.solidHover },
					},
				},
			},
			{
				color: 'secondary',
				variant: 'solid',
				style: {
					backgroundColor: vars.bg.muted,
					color: vars.fg.secondary,
					selectors: {
						[HOVER]: { backgroundColor: vars.bg.mutedHover },
					},
				},
			},
			{
				color: 'secondary_inverted',
				variant: 'solid',
				style: {
					backgroundColor: fallbackVar(invertedBgVar, vars.inverted.solid),
					color: fallbackVar(invertedFgVar, vars.inverted.onSolid),
					selectors: {
						[HOVER]: { backgroundColor: fallbackVar(invertedHoverBgVar, vars.inverted.solidHover) },
					},
				},
			},
			{
				color: 'negative_subtle',
				variant: 'solid',
				style: {
					backgroundColor: vars.negative.subtle,
					color: vars.negative.onSubtle,
					selectors: {
						[HOVER]: { backgroundColor: vars.negative.subtleHover },
					},
				},
			},
			{
				color: 'primary_subtle',
				variant: 'solid',
				style: {
					backgroundColor: vars.accent.subtle,
					color: vars.accent.onSubtle,
					selectors: {
						[HOVER]: { backgroundColor: vars.accent.subtleHover },
					},
				},
			},
			{
				color: 'negative',
				variant: 'ghost',
				style: {
					backgroundColor: 'transparent',
					color: vars.negative.fg,
					selectors: { [HOVER]: { backgroundColor: vars.negative.subtleHover } },
				},
			},
			{
				color: 'primary',
				variant: 'ghost',
				style: {
					backgroundColor: 'transparent',
					color: vars.accent.fg,
					selectors: { [HOVER]: { backgroundColor: vars.accent.subtleHover } },
				},
			},
			{
				color: 'secondary',
				variant: 'ghost',
				style: {
					backgroundColor: 'transparent',
					color: vars.fg.secondary,
					selectors: { [HOVER]: { backgroundColor: vars.bg.hover } },
				},
			},
			{
				color: 'negative',
				variant: 'outline',
				style: {
					border: `1px solid ${vars.negative.solid}`,
					backgroundColor: vars.bg.base,
					color: vars.negative.fg,
					selectors: { [HOVER]: { backgroundColor: vars.negative.subtle } },
				},
			},
			{
				color: 'negative_subtle',
				variant: 'outline',
				style: {
					border: `1px solid ${vars.negative.solid}`,
					backgroundColor: vars.bg.base,
					color: vars.negative.fg,
					selectors: { [HOVER]: { backgroundColor: vars.negative.subtle } },
				},
			},
			{
				color: 'primary',
				variant: 'outline',
				style: {
					border: `1px solid ${vars.accent.solid}`,
					backgroundColor: vars.bg.base,
					color: vars.accent.fg,
					selectors: { [HOVER]: { backgroundColor: vars.accent.subtle } },
				},
			},
			{
				color: 'primary_subtle',
				variant: 'outline',
				style: {
					border: `1px solid ${vars.accent.solid}`,
					backgroundColor: vars.bg.base,
					color: vars.accent.fg,
					selectors: { [HOVER]: { backgroundColor: vars.accent.subtle } },
				},
			},
			{
				color: 'secondary',
				variant: 'outline',
				style: {
					border: `1px solid ${vars.border.strong}`,
					backgroundColor: vars.bg.base,
					color: vars.fg.secondary,
					selectors: { [HOVER]: { backgroundImage: `linear-gradient(${vars.bg.hover}, ${vars.bg.hover})` } },
				},
			},
			{
				color: 'secondary_inverted',
				variant: 'outline',
				style: {
					border: `1px solid ${vars.border.strong}`,
					backgroundColor: vars.bg.base,
					color: vars.fg.secondary,
					selectors: { [HOVER]: { backgroundImage: `linear-gradient(${vars.bg.hover}, ${vars.bg.hover})` } },
				},
			},
			{
				shape: 'round',
				size: 'large',
				style: { padding: 0, width: ROUND_SIZE.large, height: ROUND_SIZE.large },
			},
			{
				shape: 'round',
				size: 'small',
				style: { padding: 0, width: ROUND_SIZE.small, height: ROUND_SIZE.small },
			},
			{
				shape: 'round',
				size: 'tiny',
				style: { padding: 0, width: ROUND_SIZE.tiny, height: ROUND_SIZE.tiny },
			},
			{
				shape: 'rectangular',
				size: 'large',
				style: { gap: 3, borderRadius: 10, paddingBlock: 12, paddingInline: 25 },
			},
			{
				shape: 'rectangular',
				size: 'small',
				style: { gap: 3, borderRadius: 8, paddingBlock: 8, paddingInline: 13 },
			},
			{
				shape: 'rectangular',
				size: 'tiny',
				style: { gap: 2, borderRadius: 6, paddingBlock: 5, paddingInline: 9 },
			},
		],
	},
	{ debugId: 'button', layer: components },
);

export const textSize = styleVariants(fontSize, (value) => ({
	'@layer': { [components]: { fontSize: value } },
}));

export const iconBox = recipe(
	{
		base: {
			display: 'inline-grid',
			placeContent: 'center',
			height: '1lh',
		},
		variants: {
			narrow: { false: {}, true: {} },
			pull: { false: {}, true: { marginInline: -2 } },
			size: {
				large: { width: 20 },
				small: { width: 17 },
				tiny: { width: 15 },
			},
		},
		compoundVariants: [
			{ narrow: true, size: 'large', style: { width: 10 } },
			{ narrow: true, size: 'small', style: { width: 10 } },
		],
	},
	{ debugId: 'buttonIcon', layer: components },
);

export const icon = styleVariants(iconSize, (size) => ({ width: size, height: size }));
