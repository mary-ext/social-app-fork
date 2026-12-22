import { createContext, type RefObject, useContext } from 'react';

import type { InputModality } from '#/lib/browser/input-modality';

import type { Typeahead } from '../list-navigation';

export type OpenEntry = 'first' | 'last';

export type OpenRequest = {
	method: InputModality;
	/** item to focus when opening without a selection. */
	entry?: OpenEntry;
};

export type SelectItem<Value> = {
	label: string;
	value: Value;
};

export type RootContextValue = {
	open: boolean;
	mounted: boolean;
	disabled: boolean;
	value: unknown;
	items: readonly SelectItem<unknown>[] | undefined;
	selectedItem: SelectItem<unknown> | undefined;
	placeholder: boolean;
	/** input that last opened the select. */
	openMethod: InputModality | null;
	openEntry: OpenEntry | undefined;
	anchorName: string;
	triggerId: string;
	popupId: string;
	triggerRef: RefObject<HTMLElement | null>;
	positionerRef: RefObject<HTMLDialogElement | null>;
	popupRef: RefObject<HTMLDivElement | null>;
	typeahead: Typeahead;
	/**
	 * @param open requested open state
	 * @param request details of the opening interaction; omitted on close
	 * @returns whether the change was accepted
	 */
	setOpen: (open: boolean, request?: OpenRequest) => boolean;
	/** commits a value and closes the popup. */
	select: (value: unknown) => void;
	onTransitionSettled: (open: boolean) => void;
};

export const RootContext = createContext<RootContextValue | null>(null);
RootContext.displayName = 'SelectRootContext';

/**
 * @returns the enclosing select's state
 * @throws if called outside `Root`
 */
export const useRootContext = (): RootContextValue => {
	const ctx = useContext(RootContext);
	if (ctx === null) {
		throw new Error(`select parts require <Select.Root>`);
	}
	return ctx;
};

export const ItemSelectedContext = createContext<boolean | null>(null);
ItemSelectedContext.displayName = 'SelectItemSelectedContext';

/**
 * @returns whether the enclosing item is selected
 * @throws if called outside `Item`
 */
export const useItemSelected = (): boolean => {
	const selected = useContext(ItemSelectedContext);
	if (selected === null) {
		throw new Error(`item parts require <Select.Item>`);
	}
	return selected;
};

export const SELECTED_ITEM_SELECTOR = '[role="option"][aria-selected="true"]';

/**
 * @param value a selected value
 * @returns whether the value is `null`, `undefined`, or an empty string
 */
export const isEmptyValue = (value: unknown): boolean => {
	return value === null || value === undefined || value === '';
};
