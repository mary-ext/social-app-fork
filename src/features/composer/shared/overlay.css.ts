import { style } from '@vanilla-extract/css';

import { hover } from '#/styles/interaction';
import { staticColors } from '#/styles/static';

// keep contrast over media in either theme.
const OVERLAY_BACKGROUND = 'rgba(0, 0, 0, 0.72)';
const OVERLAY_HOVER_BACKGROUND = 'rgba(0, 0, 0, 0.85)';

// an odd-sized box centers 13px icons at integer offsets.
export const OVERLAY_SIZE = 27;

export const overlay = style({
	backgroundColor: OVERLAY_BACKGROUND,
	color: staticColors.white,
	selectors: {
		[hover(':not(:disabled)')]: { backgroundColor: OVERLAY_HOVER_BACKGROUND },
		'&:disabled': { opacity: 0.5, cursor: 'default' },
	},
});

export const roundButton = style({
	borderRadius: 999,
	width: OVERLAY_SIZE,
	height: OVERLAY_SIZE,
	padding: 0,
});

export const overlayButton = style([overlay, roundButton]);

// 13px scales the glyphs' 2-unit strokes to roughly 1px.
export const overlayIcon = style({
	display: 'block',
	width: 13,
	height: 13,
});
