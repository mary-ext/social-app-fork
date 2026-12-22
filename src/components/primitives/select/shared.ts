import type { RefObject } from 'react';

import type { InputModality } from '#/lib/browser/input-modality';

import type { Typeahead } from '../list-navigation';
import { createRequiredContext } from '../required-context';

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

/** the enclosing select's state; the hook throws outside its provider. */
export const [RootContext, useRootContext] = createRequiredContext<RootContextValue>(
	'SelectRootContext',
	`select parts require <Select.Root>`,
);

/** whether the enclosing item is selected; the hook throws outside its provider. */
export const [ItemSelectedContext, useItemSelected] = createRequiredContext<boolean>(
	'SelectItemSelectedContext',
	`item parts require <Select.Item>`,
);

export const SELECTED_ITEM_SELECTOR = '[role="option"][aria-selected="true"]';

/**
 * @param value a selected value
 * @returns whether the value is `null`, `undefined`, or an empty string
 */
export const isEmptyValue = (value: unknown): boolean => {
	return value === null || value === undefined || value === '';
};
