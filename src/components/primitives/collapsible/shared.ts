import type { RefObject } from 'react';

import type { ChangeDetails } from '../change-details';
import { createRequiredContext } from '../required-context';

export type OpenChangeDetails = ChangeDetails<'none'>;

export type RootContextValue = {
	open: boolean;
	disabled: boolean;
	mounted: boolean;
	rootRef: RefObject<HTMLDetailsElement | null>;
	/**
	 * @param open requested open state
	 * @param event event that caused the request
	 * @returns whether the change was accepted
	 */
	setOpen: (open: boolean, event: Event) => boolean;
	onTransitionSettled: (open: boolean) => void;
};

/** the enclosing collapsible's state; the hook throws outside its provider. */
export const [RootContext, useRootContext] = createRequiredContext<RootContextValue>(
	'CollapsibleRootContext',
	`collapsible parts require <Collapsible.Root>`,
);
