import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { borderRadius, space } from '#/styles/tokens.css';

export const frame = style({
	position: 'relative',
	backgroundColor: vars.bg.base,
});

export const avatarAnchor = style({
	position: 'relative',
});

export const avatarRing = style({
	boxSizing: 'border-box',
	display: 'flex',
	position: 'absolute',
	// straddle the banner's bottom edge
	top: -46,
	left: 10,
	borderWidth: 2,
	borderStyle: 'solid',
	borderRadius: borderRadius.full,
	borderColor: vars.bg.base,
	backgroundColor: vars.bg.base,
	width: 94,
	height: 94,
});

export const body = style({
	paddingTop: space.md,
	paddingBottom: space.sm,
	paddingInline: space.lg,
	overflow: 'hidden',
});

export const buttonRow = style({
	display: 'flex',
	flexDirection: 'row',
	alignItems: 'center',
	justifyContent: 'flex-end',
	paddingBottom: space.sm,
	paddingLeft: 90,
});

export const actionPill = style({
	flexShrink: 0,
	borderRadius: borderRadius.full,
	backgroundColor: vars.bg.muted,
	width: 132,
	height: 33,
});

export const nameBlock = style({
	display: 'flex',
	flexDirection: 'column',
	gap: space.xs,
	paddingTop: space._2xs,
	paddingBottom: space.sm,
});

export const section = style({
	display: 'flex',
	flexDirection: 'column',
	gap: space.md,
});

export const metricsRow = style({
	display: 'flex',
	flexDirection: 'row',
	gap: space.sm,
	alignItems: 'center',
});
