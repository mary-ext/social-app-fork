import { createContext } from 'react';

import type { ChangeDetails } from '../change-details';
import { type DataAttributes, dataAttributes } from '../data-attributes';
import {
	type CheckedState,
	getCheckedInputAttributes,
	getNativeInputAttributes,
	type NativeInputState,
} from '../native-input';
import { createRequiredContext } from '../required-context';

export type CheckedChangeDetails = ChangeDetails<'none'>;

export type GroupContextValue = {
	value: readonly string[];
	disabled: boolean;
	/**
	 * @param value the checkbox's value
	 * @param checked requested checked state
	 * @param details shared change details
	 */
	setGroupValue: (value: string, checked: boolean, details: CheckedChangeDetails) => void;
};

export const GroupContext = createContext<GroupContextValue | null>(null);
GroupContext.displayName = 'CheckboxGroupContext';

export type CheckboxState = CheckedState &
	NativeInputState & {
		indeterminate: boolean;
	};

/** the enclosing checkbox's state; the hook throws outside its provider. */
export const [CheckboxContext, useCheckboxContext] = createRequiredContext<CheckboxState>(
	'CheckboxContext',
	`checkbox parts require <Checkbox.Root>`,
);

/**
 * omits checked/unchecked attributes for indeterminate checkboxes.
 *
 * @param state checkbox state
 * @returns `data-*` attributes for the checkbox's state
 */
export const getCheckboxAttributes = (state: CheckboxState): DataAttributes => {
	if (state.indeterminate) {
		return { ...dataAttributes({ indeterminate: true }), ...getNativeInputAttributes(state) };
	}
	return getCheckedInputAttributes(state);
};
