import { style } from '@vanilla-extract/css';

import * as navBadge from '#/components/Shell/nav-badge.css';

import { vars } from '#/styles/contract.css';
import { HOVER, MOUSE, PRESSING } from '#/styles/interaction';
import { space } from '#/styles/tokens.css';

export const bottomBar = style({
	display: 'flex',
	flexDirection: 'row',
	borderTopWidth: 1,
	borderTopStyle: 'solid',
	borderTopColor: vars.border.subtle,
	backgroundColor: vars.bg.base,
	paddingRight: 'env(safe-area-inset-right, 0px)',
	paddingBottom: 'env(safe-area-inset-bottom, 0px)',
	paddingLeft: 'env(safe-area-inset-left, 0px)',
});

export const ctrl = style({
	display: 'flex',
	position: 'relative',
	flex: 1,
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
	transitionDuration: '100ms',
	transitionProperty: 'background-color',
	transitionTimingFunction: 'cubic-bezier(0.17, 0.73, 0.14, 1)',
	height: 50,
	selectors: {
		'&:focus-visible': { outline: `2px solid ${vars.border.focus}`, outlineOffset: -2 },
		[`${MOUSE} &${HOVER}`]: { backgroundColor: vars.bg.hoverSubtle },
		[PRESSING]: { backgroundColor: vars.bg.hover },
	},
});

export const badge = style([navBadge.badge, { top: 8, left: '52%', zIndex: 1 }]);

export const hasNewBadge = style([navBadge.hasNewDot, { top: 10, left: '54%', zIndex: 1, marginLeft: 4 }]);

export const signInRow = style({
	display: 'flex',
	flexDirection: 'row',
	gap: space.sm,
	alignItems: 'center',
	justifyContent: 'space-between',
	paddingTop: 12,
	paddingRight: 16,
	paddingBottom: 12,
	paddingLeft: 16,
	width: '100%',
});

export const logoGroup = style({
	display: 'flex',
	flexDirection: 'row',
	gap: space.md,
	alignItems: 'center',
});

export const logotypeWrapper = style({
	display: 'flex',
	paddingTop: 4,
});

export const navIcon = style({
	width: 24,
	height: 24,
	color: vars.fg.primary,
});

export const logo = style({
	width: 24,
	height: 'auto',
	color: vars.accent.solid,
});

export const logotype = style({
	width: 72,
	height: 'auto',
	color: vars.fg.primary,
});
