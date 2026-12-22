import type { RefObject } from 'react';

import type { ChangeDetails } from '../change-details';
import type { HoverPopupState } from '../hover-popup';
import { createRequiredContext } from '../required-context';

export type OpenChangeReason =
	| 'escape-key'
	| 'focus-out'
	| 'light-dismiss'
	| 'outside-press'
	| 'trigger-focus'
	| 'trigger-hover';

export type OpenChangeDetails = ChangeDetails<OpenChangeReason>;

export type RootContextValue = HoverPopupState<OpenChangeReason> & {
	/** hovered trigger's `closeDelay`. */
	closeDelayRef: RefObject<number>;
	/** schedules a close only for hover-opened cards. */
	startHoverClose: (event: Event) => void;
};

/** the enclosing preview card's state; the hook throws outside its provider. */
export const [RootContext, useRootContext] = createRequiredContext<RootContextValue>(
	'PreviewCardRootContext',
	`preview card parts require <PreviewCard.Root>`,
);
