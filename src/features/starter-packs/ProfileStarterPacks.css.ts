import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { space } from '#/styles/tokens.css';

export const createAnother = style({
	display: 'flex',
	justifyContent: 'center',
	borderTopWidth: 1,
	borderTopStyle: 'solid',
	borderTopColor: vars.border.subtle,
	paddingTop: space.lg,
	paddingBottom: space.lg,
});
