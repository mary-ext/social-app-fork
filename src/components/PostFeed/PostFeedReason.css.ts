import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';

export const includeReason = style({
	display: 'flex',
	flexDirection: 'row',
	gap: 4,
	alignItems: 'center',
	marginBottom: 2,
	marginLeft: (13 + 4) * -1,
	color: vars.fg.secondary,
});

export const reasonIcon = style({
	width: 13,
	height: 13,
});

export const reasonIconPlaceholder = style([reasonIcon, { color: vars.bg.muted }]);
