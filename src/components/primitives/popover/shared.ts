import { createContext, type RefObject, useContext } from 'react';

import type { Timeout } from '#/lib/hooks/use-timeout';

import type { ChangeDetails } from '../change-details';
import { PopupHandle, useRootOrEnclosing } from '../popup-handle';

export type OpenChangeReason =
	| 'close-press'
	| 'escape-key'
	| 'focus-out'
	| 'imperative-action'
	| 'outside-press'
	| 'trigger-hover'
	| 'trigger-press';

export type OpenChangeDetails = ChangeDetails<OpenChangeReason>;

export type OpenChangeRequest = {
	reason: OpenChangeReason;
	event: Event;
	/** trigger to anchor to; keeps the current one when omitted. */
	trigger?: HTMLElement;
	/** for hover opens, the delay before a hover-driven close. */
	hoverCloseDelay?: number;
};

export type RootContextValue = {
	open: boolean;
	mounted: boolean;
	/** effective modality for the current open reason. */
	modal: boolean;
	openReason: OpenChangeReason | null;
	anchorName: string;
	popupId: string;
	activeTrigger: HTMLElement | null;
	positionerRef: RefObject<HTMLDialogElement | null>;
	popupRef: RefObject<HTMLDivElement | null>;
	/** records React-tree membership, including events from nested portals. */
	markInside: (event: Event) => void;
	/** shared hover timer; opening and closing cancel each other's pending work. */
	timeout: Timeout;
	/**
	 * @param open requested open state
	 * @param request reason and interaction details
	 * @returns whether the change was accepted
	 */
	setOpen: (open: boolean, request: OpenChangeRequest) => boolean;
	startHoverClose: (event: Event) => void;
	/** claims the anchor if unclaimed; returns a cleanup. */
	claimTrigger: (trigger: HTMLElement) => () => void;
	onTransitionSettled: (open: boolean) => void;
};

export const RootContext = createContext<RootContextValue | null>(null);
RootContext.displayName = 'PopoverRootContext';

/**
 * @returns the enclosing popover's state
 * @throws if called outside `Root`
 */
export const useRootContext = (): RootContextValue => {
	const ctx = useContext(RootContext);
	if (ctx === null) {
		throw new Error(`popover parts require <Popover.Root>`);
	}
	return ctx;
};

/** connects detached triggers to a `Root` and provides imperative control. */
export class Handle extends PopupHandle<RootContextValue> {}

/** @returns a handle to pass to a `Root` and its detached triggers */
export const createHandle = (): Handle => {
	return new Handle();
};

// every other field is stable for the lifetime of a root.
/**
 * @param prev state a handle was last given
 * @param next current state
 * @returns whether the change is irrelevant to detached triggers
 */
export const isUnchanged = (prev: RootContextValue, next: RootContextValue): boolean => {
	return (
		prev.open === next.open &&
		prev.mounted === next.mounted &&
		prev.modal === next.modal &&
		prev.openReason === next.openReason &&
		prev.activeTrigger === next.activeTrigger
	);
};

/**
 * @param handle handle of a detached root; the enclosing root is used otherwise
 * @returns the popover's state, or `null` while a detached root is unmounted
 * @throws if neither a handle nor an enclosing `Root` is present
 */
export const useTriggerRootContext = (handle: Handle | undefined): RootContextValue | null => {
	return useRootOrEnclosing(
		handle,
		useContext(RootContext),
		`<Popover.Trigger> requires <Popover.Root> or a handle`,
	);
};
