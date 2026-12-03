import { style } from '@vanilla-extract/css';

import { vars } from '#/styles/contract.css';
import { highlightStyle } from '#/styles/highlight';

import type { SyntaxKind } from './query-syntax';

export const list = style({
	display: 'flex',
	flexDirection: 'column',
});

export const syntaxHighlights: Record<SyntaxKind, string> = {
	hashtag: highlightStyle({ color: vars.fg.link }, 'hashtag'),
	negation: highlightStyle({ color: vars.negative.fg }, 'negation'),
	operator: highlightStyle({ color: vars.fg.secondary }, 'operator'),
	operatorValue: highlightStyle({ color: vars.accent.onSubtle }, 'operatorValue'),
	quoted: highlightStyle({ color: vars.accent.onSubtle }, 'quoted'),
};
