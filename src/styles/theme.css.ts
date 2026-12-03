import { assignVars, globalStyle } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { withAlpha } from '#/styles/functions';
import { staticColors } from '#/styles/static';
import { fontFamily } from '#/styles/tokens.css';

const alpha = (hex: string, opacity: number) => {
	const a = Math.round(opacity * 255).toString(16);
	return hex + a.padStart(2, '0');
};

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

globalStyle(':root[data-scheme="light"]', {
	colorScheme: 'light',
});

globalStyle(':root[data-scheme="dark"]', {
	colorScheme: 'dark',
});

globalStyle('.theme--light', {
	colorScheme: 'light',
	vars: assignVars(vars, {
		bg: {
			backdrop: 'rgba(0, 0, 0, 0.8)',
			base: '#FFFFFF',
			drawerBackdrop: 'rgba(0, 57, 117, 0.1)',
			elevated: '#FFFFFF',
			hover: withAlpha('#405168', '8%'),
			hoverSubtle: withAlpha('#405168', '4%'),
			muted: '#EFF2F6',
			mutedHover: '#DCE2EA',
			subtle: '#F9FAFB',
			unread: '#F5F9FF',
		},
		fg: {
			link: '#006AFF',
			muted: '#667B99',
			primary: '#000000',
			secondary: '#405168',
			subtle: '#8798B0',
		},
		border: {
			default: '#C0CAD8',
			focus: '#006AFF',
			media: '#DCE2EA',
			strong: '#A5B2C5',
			subtle: '#DCE2EA',
			thread: '#DCE2EA',
		},
		inverted: {
			onSolid: '#FFFFFF',
			solid: '#232E3E',
			solidHover: '#111822',
		},
		accent: {
			border: '#A8CCFF',
			fg: '#0059D6',
			onSolid: staticColors.white,
			onSubtle: '#0059D6',
			solid: '#006AFF',
			solidHover: '#0059D6',
			subtle: '#E5F0FF',
			subtleHover: '#CCE1FF',
		},
		negative: {
			border: '#FBBBCA',
			fg: '#CA123D',
			onSolid: staticColors.white,
			onSubtle: '#A71134',
			solid: '#E91646',
			solidHover: '#CA123D',
			subtle: '#FEE7EC',
			subtleHover: '#FDD3DD',
		},
		positive: {
			border: '#A3FACF',
			fg: '#036D38',
			onSolid: staticColors.white,
			solid: '#09B35E',
			subtle: '#ECFEF5',
		},
		warning: {
			solid: '#FFC404',
		},
		social: {
			like: '#EC4899',
			repost: '#09B35E',
		},
		tooltip: {
			bg: '#DCE2EA',
			fg: '#000000',
		},
		shadow: shadows(0.1),
	}),
});

globalStyle('.theme--dark', {
	colorScheme: 'dark',
	vars: assignVars(vars, {
		bg: {
			backdrop: 'rgba(0, 0, 0, 0.8)',
			base: '#000000',
			drawerBackdrop: 'rgba(1, 82, 168, 0.1)',
			elevated: '#000000',
			hover: withAlpha('#667B99', '20%'),
			hoverSubtle: withAlpha('#667B99', '9%'),
			muted: '#19222E',
			mutedHover: '#232E3E',
			subtle: '#111822',
			unread: '#202F43',
		},
		fg: {
			link: '#4291FF',
			muted: '#667B99',
			primary: '#FFFFFF',
			secondary: '#A5B2C5',
			subtle: '#526580',
		},
		border: {
			default: '#313F54',
			focus: '#006AFF',
			media: withAlpha('#405168', '60%'),
			strong: '#405168',
			subtle: '#232E3E',
			thread: '#313F54',
		},
		inverted: {
			onSolid: '#000000',
			solid: '#DCE2EA',
			solidHover: '#F9FAFB',
		},
		accent: {
			border: '#002861',
			fg: '#4291FF',
			onSolid: staticColors.white,
			onSubtle: '#75AFFF',
			solid: '#006AFF',
			solidHover: '#4291FF',
			subtle: '#001E47',
			subtleHover: '#002861',
		},
		negative: {
			border: '#5F071C',
			fg: '#F65A7F',
			onSolid: staticColors.white,
			onSubtle: '#FDD3DD',
			solid: '#E91646',
			solidHover: '#F65A7F',
			subtle: '#430413',
			subtleHover: '#5F071C',
		},
		positive: {
			border: '#033F21',
			fg: '#2CF28F',
			onSolid: staticColors.white,
			solid: '#09B35E',
			subtle: '#021D0F',
		},
		warning: {
			solid: '#FFC404',
		},
		social: {
			like: '#EC4899',
			repost: '#09B35E',
		},
		tooltip: {
			bg: '#232E3E',
			fg: '#FFFFFF',
		},
		shadow: shadows(0.4),
	}),
});

globalStyle('.theme--dim', {
	colorScheme: 'dark',
	vars: assignVars(vars, {
		bg: {
			backdrop: 'rgba(0, 0, 0, 0.8)',
			base: '#151D28',
			drawerBackdrop: 'rgba(10, 13, 16, 0.8)',
			elevated: '#151D28',
			hover: withAlpha('#6F839F', '14%'),
			hoverSubtle: withAlpha('#6F839F', '6%'),
			muted: '#222E3F',
			mutedHover: '#2C3A4E',
			subtle: '#1C2736',
			unread: '#071F40',
		},
		fg: {
			link: '#4D97FF',
			muted: '#6F839F',
			primary: '#FFFFFF',
			secondary: '#ABB8C9',
			subtle: '#586C89',
		},
		border: {
			default: '#394960',
			focus: '#0F73FF',
			media: withAlpha('#485B75', '60%'),
			strong: '#485B75',
			subtle: '#2C3A4E',
			thread: '#394960',
		},
		inverted: {
			onSolid: '#151D28',
			solid: '#E2E7EE',
			solidHover: '#F9FAFB',
		},
		accent: {
			border: '#0E4490',
			fg: '#4D97FF',
			onSolid: staticColors.white,
			onSubtle: '#80B5FF',
			solid: '#0F73FF',
			solidHover: '#4D97FF',
			subtle: '#122949',
			subtleHover: '#123464',
		},
		negative: {
			border: '#910D2C',
			fg: '#F76486',
			onSolid: staticColors.white,
			onSubtle: '#FDD8E1',
			solid: '#EB2452',
			solidHover: '#F76486',
			subtle: '#500B1C',
			subtleHover: '#6F0B22',
		},
		positive: {
			border: '#04522B',
			fg: '#31F291',
			onSolid: staticColors.white,
			solid: '#0AC266',
			subtle: '#052917',
		},
		warning: {
			solid: '#FFC404',
		},
		social: {
			like: '#EC4899',
			repost: '#0AC266',
		},
		tooltip: {
			bg: '#2C3A4E',
			fg: '#FFFFFF',
		},
		shadow: shadows(0.4),
	}),
});

globalStyle('body', {
	backgroundColor: vars.bg.base,
	fontFamily,
});
