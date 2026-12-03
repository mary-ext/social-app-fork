import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { fontWeight, space } from '#/styles/tokens.css';

export const player = style({
	display: 'flex',
	alignItems: 'center',
	gap: space.sm,
	minWidth: 0,
});

export const scrubber = style({
	flex: 1,
	minWidth: 0,
});

export const waveform = style({
	height: 28,
	cursor: 'pointer',
	selectors: {
		'&:has(:focus-visible)': {
			borderRadius: 2,
			outline: `2px solid ${vars.border.focus}`,
			outlineOffset: 2,
		},
	},
});

export const waveformTrack = style({
	width: '100%',
	height: '100%',
});

export const bars = style({
	display: 'block',
	width: '100%',
	height: '100%',
	pointerEvents: 'none',
});

export const track = style({
	fill: vars.fg.subtle,
});

export const played = style({
	fill: vars.accent.solid,
});

export const time = style({
	flexShrink: 0,
	paddingInline: space.xs,
	color: vars.fg.secondary,
	fontSize: 13,
	fontVariantNumeric: 'tabular-nums',
	fontWeight: fontWeight.semiBold,
});
