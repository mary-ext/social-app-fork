import type { ChangeDetails } from '../change-details';
import type { Orientation } from '../composite';
import { createRequiredContext } from '../required-context';

export type { Orientation };

export type TabValue = number | string;

export type ValueChangeDetails = ChangeDetails<'none'>;

export type RootContextValue = {
	value: TabValue | null;
	orientation: Orientation;
	/**
	 * @param value tab value
	 * @returns the matching tab's id
	 */
	getTabId: (value: TabValue) => string;
	/**
	 * @param value tab value
	 * @returns the matching panel's id
	 */
	getPanelId: (value: TabValue) => string;
	/**
	 * @param value requested value
	 * @param event event that caused the request
	 */
	setValue: (value: TabValue, event: Event) => void;
};

/** the enclosing tabs' state; the hook throws outside its provider. */
export const [RootContext, useRootContext] = createRequiredContext<RootContextValue>(
	'TabsRootContext',
	`tabs parts require <Tabs.Root>`,
);
