import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { mediaBorder } from '#/styles/media-border.css';
import { borderRadius, space } from '#/styles/tokens.css';

export const container = style([
	mediaBorder,
	{
		display: 'flex',
		position: 'relative',
		flex: 1,
		flexDirection: 'column',
		gap: space.lg,
		alignItems: 'center',
		justifyContent: 'center',
		borderRadius: borderRadius.md,
		backgroundColor: vars.bg.subtle,
		paddingInline: space.lg,
		overflow: 'hidden',
	},
]);

export const text = style({
	maxWidth: 300,
	color: vars.fg.primary,
});
