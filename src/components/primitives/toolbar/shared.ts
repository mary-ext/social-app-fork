import { createContext, useContext } from 'react';

import type { Orientation } from '../composite';
import { createRequiredContext } from '../required-context';

export type { Orientation };

export type RootContextValue = {
	orientation: Orientation;
	disabled: boolean;
};

/** the enclosing toolbar's state; the hook throws outside its provider. */
export const [RootContext, useRootContext] = createRequiredContext<RootContextValue>(
	'ToolbarRootContext',
	`toolbar parts require <Toolbar.Root>`,
);

export const GroupContext = createContext<boolean>(false);
GroupContext.displayName = 'ToolbarGroupContext';

/** @returns whether an enclosing toolbar or toolbar group is disabled; `false` outside a toolbar */
export const useToolbarDisabled = (): boolean => {
	const root = useContext(RootContext);
	const group = useContext(GroupContext);
	return (root?.disabled ?? false) || group;
};
