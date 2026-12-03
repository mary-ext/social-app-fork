import { style } from '@vanilla-extract/css';

import * as tooltipStyles from '#/components/Tooltip.css';

import { vars } from '#/styles/contract.css';
import { hover } from '#/styles/interaction';
import { recipe } from '#/styles/recipe';
import { staticColors } from '#/styles/static';

// support-button green kept dark across themes for white text
const SUPPORT_BG = 'light-dark(#04904A, #049F52)';
const SUPPORT_BG_HOVER = 'light-dark(#036D38, #038142)';

/** compact sizing overrides for a small Button. */
export const pill = recipe(
	{
		base: {
			maxWidth: '100%',
			paddingBlock: 6,
			paddingLeft: 10,
			color: vars.fg.primary,
		},
		variants: {
			end: {
				arrow: { paddingRight: 10 },
				grip: { paddingRight: 8 },
			},
			support: {
				false: {},
				true: {
					backgroundColor: SUPPORT_BG,
					color: staticColors.white,
					selectors: {
						[hover()]: { backgroundColor: SUPPORT_BG_HOVER },
					},
				},
			},
		},
		defaultVariants: { support: false },
	},
	{ debugId: 'pill' },
);

const DASHED_BORDER = 1;

/** dashed "add" pill for an outline Button; its padding gives up the border to match {@link pill}. */
export const dashedPill = style({
	borderStyle: 'dashed',
	borderWidth: DASHED_BORDER,
	borderColor: vars.fg.secondary,
	paddingBlock: 6 - DASHED_BORDER,
	paddingRight: 12 - DASHED_BORDER,
	paddingLeft: 10 - DASHED_BORDER,
});

export const label = style({
	minWidth: 0,
	overflow: 'hidden',
	textOverflow: 'ellipsis',
});

// match the small ButtonIcon slot to align favicons with provider logos.
export const faviconSlot = style({
	display: 'inline-grid',
	flexShrink: 0,
	placeContent: 'center',
	marginInline: -2,
	width: 17,
	height: 17,
});

export const preview = style([
	tooltipStyles.popup,
	{
		maxWidth: 360,
		whiteSpace: 'normal',
		overflowWrap: 'anywhere',
	},
]);

export const grip = recipe(
	{
		base: {
			flexShrink: 0,
			marginLeft: -2,
			width: 14,
			height: 14,
		},
		variants: {
			support: {
				false: { color: vars.fg.subtle },
				true: { opacity: 0.7, color: staticColors.white },
			},
		},
	},
	{ debugId: 'grip' },
);

export const arrow = style({
	flexShrink: 0,
	marginLeft: -4,
	width: 12,
	height: 12,
});
