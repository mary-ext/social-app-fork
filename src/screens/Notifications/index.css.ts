import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';

export const warning = style({
	borderBottom: `1px solid ${vars.border.subtle}`,
	paddingBlock: 12,
	paddingInline: 16,
});
