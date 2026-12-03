import { style, styleVariants } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { borderRadius, iconSize, space } from '#/styles/tokens.css';

import { overlayButton, overlayIcon } from '../shared/overlay.css';
import { revealOnHover } from '../shared/reveal.css';

const bordered = style({
	border: `1px solid ${vars.border.subtle}`,
	borderRadius: borderRadius.md,
});

export const frame = styleVariants({
	bare: { position: 'relative' },
	card: [bordered, { position: 'relative', overflow: 'hidden' }],
	notice: [
		bordered,
		{
			display: 'flex',
			alignItems: 'center',
			gap: space.xs,
			padding: space.sm,
			paddingLeft: space.md,
			backgroundColor: vars.bg.subtle,
		},
	],
});

export const actions = style([
	revealOnHover,
	{
		position: 'absolute',
		top: space.sm,
		right: space.sm,
	},
]);

export const noticeActions = style({
	marginLeft: 'auto',
});

export const notice = style({
	display: 'flex',
	alignItems: 'center',
	gap: space.sm,
	minWidth: 0,
	color: vars.fg.muted,
});

export const noticeIcon = style({
	flexShrink: 0,
	width: iconSize.sm,
	height: iconSize.sm,
});

export const body = style({
	display: 'flex',
	flexDirection: 'column',
	gap: space._2xs,
	padding: `${space.sm}px ${space.md}px`,
});

export const skeletonThumb = style({
	aspectRatio: '1.91 / 1',
	backgroundColor: vars.bg.muted,
});

export const placeholder = style({
	padding: space.md,
});

export const status = style({
	display: 'flex',
	alignItems: 'center',
	gap: space.xs,
	marginTop: space.xs,
});

export const removeButton = style([overlayButton]);

export const removeIcon = style([overlayIcon]);
