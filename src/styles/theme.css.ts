import { assignVars, globalStyle } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { withAlpha } from '#/styles/functions';
import { DARK_PALETTE, DIM_PALETTE, LIGHT_PALETTE, type Palette } from '#/styles/palette';
import { staticColors } from '#/styles/static';
import { fontFamily } from '#/styles/tokens.css';

const alpha = (hex: string, opacity: number) => {
	const a = Math.round(opacity * 255).toString(16);
	return hex + a.padStart(2, '0');
};

// shadows tint from pure black in every theme, so this never had to ride along as a themed palette entry
const shadows = (opacity: number) => {
	const c = alpha(staticColors.black, opacity);
	return {
		dialog: `0 0 30px ${c}`,
		lg: `0 20px 25px -5px ${c}, 0 8px 10px -6px ${c}`,
		md: `0 10px 15px -3px ${c}, 0 4px 6px -4px ${c}`,
		sm: `0 4px 6px -1px ${c}, 0 2px 4px -2px ${c}`,
		xs: `0 2px 8px 0 ${c}`,
	};
};

interface ThemeOptions {
	accentBorder: 'primary_100' | 'primary_200';
	accentOnSubtle: 'primary_600' | 'primary_700';
	drawerBackdrop: string;
	hoverOpacity: string;
	/**
	 * palette step for link text. the dark palettes mirror the light one around each ramp's midpoint, so
	 * `primary_500` is the same color in every theme and lands near the 4.5:1 floor on dark backgrounds — the
	 * darker themes step up to keep link text legible.
	 */
	linkStep: 'primary_500' | 'primary_600';
	mediaBorder: string;
	negativeBorder: 'negative_100' | 'negative_200';
	negativeOnSubtle: 'negative_700' | 'negative_900';
	palette: Palette;
	shadowOpacity: number;
	threadBorder: 'contrast_100' | 'contrast_200';
	/** unread background; dark themes need more contrast than primary_25 provides. */
	unreadTint: string;
}

const themeValues = ({
	accentBorder,
	accentOnSubtle,
	drawerBackdrop,
	hoverOpacity,
	linkStep,
	mediaBorder,
	negativeBorder,
	negativeOnSubtle,
	palette,
	shadowOpacity,
	threadBorder,
	unreadTint,
}: ThemeOptions) => ({
	bg: {
		backdrop: 'rgba(0, 0, 0, 0.8)',
		base: palette.contrast_0,
		drawerBackdrop,
		elevated: palette.contrast_0,
		hover: withAlpha(palette.contrast_50, hoverOpacity),
		muted: palette.contrast_50,
		mutedHover: palette.contrast_100,
		subtle: palette.contrast_25,
		unread: unreadTint,
	},
	fg: {
		link: palette[linkStep],
		muted: palette.contrast_500,
		primary: palette.contrast_1000,
		secondary: palette.contrast_700,
		subtle: palette.contrast_400,
	},
	border: {
		default: palette.contrast_200,
		focus: palette.primary_500,
		media: mediaBorder,
		strong: palette.contrast_300,
		subtle: palette.contrast_100,
		thread: palette[threadBorder],
	},
	inverted: {
		onSolid: palette.contrast_0,
		solid: palette.contrast_900,
		solidHover: palette.contrast_975,
	},
	accent: {
		border: palette[accentBorder],
		fg: palette.primary_600,
		onSolid: staticColors.white,
		onSubtle: palette[accentOnSubtle],
		solid: palette.primary_500,
		solidHover: palette.primary_600,
		subtle: palette.primary_50,
		subtleHover: palette.primary_100,
	},
	negative: {
		border: palette[negativeBorder],
		fg: palette.negative_600,
		onSolid: staticColors.white,
		onSubtle: palette[negativeOnSubtle],
		solid: palette.negative_500,
		solidHover: palette.negative_600,
		subtle: palette.negative_50,
		subtleHover: palette.negative_100,
	},
	positive: {
		border: palette.positive_100,
		fg: palette.positive_700,
		onSolid: staticColors.white,
		solid: palette.positive_500,
		subtle: palette.positive_25,
	},
	warning: {
		solid: palette.yellow,
	},
	social: {
		like: palette.pink,
		repost: palette.positive_500,
	},
	tooltip: {
		bg: palette.contrast_100,
		fg: palette.contrast_1000,
	},
	shadow: shadows(shadowOpacity),
});

globalStyle(':root[data-scheme="light"]', {
	colorScheme: 'light',
});

globalStyle(':root[data-scheme="dark"]', {
	colorScheme: 'dark',
});

globalStyle('.theme--light', {
	colorScheme: 'light',
	vars: assignVars(
		vars,
		themeValues({
			accentBorder: 'primary_200',
			accentOnSubtle: 'primary_600',
			drawerBackdrop: 'rgba(0, 57, 117, 0.1)',
			hoverOpacity: '50%',
			linkStep: 'primary_500',
			mediaBorder: LIGHT_PALETTE.contrast_100,
			negativeBorder: 'negative_200',
			negativeOnSubtle: 'negative_700',
			palette: LIGHT_PALETTE,
			shadowOpacity: 0.1,
			threadBorder: 'contrast_100',
			unreadTint: LIGHT_PALETTE.primary_25,
		}),
	),
});

globalStyle('.theme--dark', {
	colorScheme: 'dark',
	vars: assignVars(
		vars,
		themeValues({
			accentBorder: 'primary_100',
			accentOnSubtle: 'primary_700',
			drawerBackdrop: 'rgba(1, 82, 168, 0.1)',
			hoverOpacity: '40%',
			linkStep: 'primary_600',
			mediaBorder: withAlpha(DARK_PALETTE.contrast_300, '60%'),
			negativeBorder: 'negative_100',
			negativeOnSubtle: 'negative_900',
			palette: DARK_PALETTE,
			shadowOpacity: 0.4,
			threadBorder: 'contrast_200',
			unreadTint: '#202F43',
		}),
	),
});

globalStyle('.theme--dim', {
	colorScheme: 'dark',
	vars: assignVars(
		vars,
		themeValues({
			accentBorder: 'primary_200',
			accentOnSubtle: 'primary_700',
			drawerBackdrop: 'rgba(10, 13, 16, 0.8)',
			hoverOpacity: '45%',
			linkStep: 'primary_600',
			mediaBorder: withAlpha(DIM_PALETTE.contrast_300, '60%'),
			negativeBorder: 'negative_200',
			negativeOnSubtle: 'negative_900',
			palette: DIM_PALETTE,
			shadowOpacity: 0.4,
			threadBorder: 'contrast_200',
			unreadTint: '#071F40',
		}),
	),
});

globalStyle('body', {
	backgroundColor: vars.bg.base,
	fontFamily,
});
