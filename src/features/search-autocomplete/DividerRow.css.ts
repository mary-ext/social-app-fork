import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { space } from '#/styles/tokens.css';

import { dividerInsetMargin } from './shared.css';

export const divider = style({
	marginBlock: space.xs,
	marginInline: dividerInsetMargin,
	borderTop: `1px solid ${vars.palette.contrast_100}`,
});
