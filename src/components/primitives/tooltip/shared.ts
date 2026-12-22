import type { ChangeDetails } from '../change-details';
import type { HoverPopupState } from '../hover-popup';
import { createRequiredContext } from '../required-context';

export type OpenChangeReason =
	| 'escape-key'
	| 'focus-out'
	| 'light-dismiss'
	| 'outside-press'
	| 'trigger-focus'
	| 'trigger-hover'
	| 'trigger-press';

export type OpenChangeDetails = ChangeDetails<OpenChangeReason>;

export type RootContextValue = HoverPopupState<OpenChangeReason> & {
	disabled: boolean;
	disableHoverablePopup: boolean;
};

/** the enclosing tooltip's state; the hook throws outside its provider. */
export const [RootContext, useRootContext] = createRequiredContext<RootContextValue>(
	'TooltipRootContext',
	`tooltip parts require <Tooltip.Root>`,
);
