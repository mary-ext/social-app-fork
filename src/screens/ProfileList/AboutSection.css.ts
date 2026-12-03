import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { space } from '#/styles/tokens.css';

export const header = style({
	display: 'flex',
	flexDirection: 'row-reverse',
	paddingBlock: space.md,
	paddingInline: space.lg,
	borderBottom: `1px solid ${vars.border.subtle}`,
});
