import { createGlobalThemeContract } from '@vanilla-extract/css';

/**
 * semantic color and elevation tokens bound to stable global CSS custom properties (`--bg-base`,
 * `--fg-primary`, etc.). built-in presets populate these in `theme.css.ts`; custom themes override the same
 * variables directly.
 */
export const vars = createGlobalThemeContract(
	{
		bg: {
			backdrop: 'bg-backdrop',
			base: 'bg-base',
			drawerBackdrop: 'bg-drawer-backdrop',
			elevated: 'bg-elevated',
			hover: 'bg-hover',
			hoverSubtle: 'bg-hover-subtle',
			muted: 'bg-muted',
			mutedHover: 'bg-muted-hover',
			subtle: 'bg-subtle',
			unread: 'bg-unread',
		},
		fg: {
			link: 'fg-link',
			muted: 'fg-muted',
			primary: 'fg-primary',
			secondary: 'fg-secondary',
			subtle: 'fg-subtle',
		},
		border: {
			default: 'border-default',
			focus: 'border-focus',
			media: 'border-media',
			strong: 'border-strong',
			subtle: 'border-subtle',
			thread: 'border-thread',
		},
		inverted: {
			onSolid: 'inverted-on-solid',
			solid: 'inverted-solid',
			solidHover: 'inverted-solid-hover',
		},
		accent: {
			border: 'accent-border',
			fg: 'accent-fg',
			onSolid: 'accent-on-solid',
			onSubtle: 'accent-on-subtle',
			solid: 'accent-solid',
			solidHover: 'accent-solid-hover',
			subtle: 'accent-subtle',
			subtleHover: 'accent-subtle-hover',
		},
		negative: {
			border: 'negative-border',
			fg: 'negative-fg',
			onSolid: 'negative-on-solid',
			onSubtle: 'negative-on-subtle',
			solid: 'negative-solid',
			solidHover: 'negative-solid-hover',
			subtle: 'negative-subtle',
			subtleHover: 'negative-subtle-hover',
		},
		positive: {
			border: 'positive-border',
			fg: 'positive-fg',
			onSolid: 'positive-on-solid',
			solid: 'positive-solid',
			subtle: 'positive-subtle',
		},
		warning: {
			solid: 'warning-solid',
		},
		social: {
			like: 'social-like',
			repost: 'social-repost',
		},
		tooltip: {
			bg: 'tooltip-bg',
			fg: 'tooltip-fg',
		},
		shadow: {
			dialog: 'shadow-dialog',
			lg: 'shadow-lg',
			md: 'shadow-md',
			sm: 'shadow-sm',
			xs: 'shadow-xs',
		},
	},
	(value, path) => value ?? path.join('-'),
);
