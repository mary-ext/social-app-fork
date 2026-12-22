import { useLayoutEffect, useSyncExternalStore } from 'react';

import { SimpleEventEmitter } from '@mary-ext/simple-event-emitter';

type PopupRoot = {
	open: boolean;
	setOpen: (open: boolean, request: { reason: 'imperative-action'; event: Event }) => boolean;
};

/** connects detached triggers to a popup's root and controls it. methods have no effect while unattached. */
export abstract class PopupHandle<Root extends PopupRoot> {
	#root: Root | null = null;
	#emitter = new SimpleEventEmitter<[]>();
	#subscribe = (listener: () => void): (() => void) => this.#emitter.subscribe(listener);

	/** whether the popup is open; `false` while no root is attached. */
	get isOpen(): boolean {
		return this.#root?.open ?? false;
	}

	/** closes the popup. */
	close(): void {
		this.#root?.setOpen(false, { reason: 'imperative-action', event: new Event('close') });
	}

	/** the attached root's state, or `null` if unattached. */
	protected get root(): Root | null {
		return this.#root;
	}

	// static, so that callers holding a handle don't see them.

	/**
	 * @param handle detached handle
	 * @returns the attached root's state, or `null` if unattached
	 */
	static getRoot<Root extends PopupRoot>(handle: PopupHandle<Root>): Root | null {
		return handle.#root;
	}

	/**
	 * updates the attached state and notifies subscribers when it changes.
	 *
	 * @param handle detached handle
	 * @param root root state, or `null` to detach
	 */
	static attach<Root extends PopupRoot>(handle: PopupHandle<Root>, root: Root | null): void {
		if (handle.#root !== root) {
			handle.#root = root;
			handle.#emitter.emit();
		}
	}

	/**
	 * @param handle detached handle
	 * @returns a subscribe function, stable for the handle's lifetime
	 */
	static getSubscribe<Root extends PopupRoot>(
		handle: PopupHandle<Root>,
	): (listener: () => void) => () => void {
		return handle.#subscribe;
	}
}

const noopSubscribe = (): (() => void) => () => {};

/**
 * subscribes to selected root state; rerenders when the selected value changes.
 *
 * @param handle detached handle, or `undefined` to skip subscribing
 * @param select maps root state (`null` when unattached) to a value stable under `Object.is` for unchanged
 *   state
 * @returns the derived value
 */
export const useHandleSelector = <Root extends PopupRoot, T>(
	handle: PopupHandle<Root> | undefined,
	select: (root: Root | null) => T,
): T => {
	return useSyncExternalStore(handle ? PopupHandle.getSubscribe(handle) : noopSubscribe, () =>
		select(handle ? PopupHandle.getRoot(handle) : null),
	);
};

/**
 * @param handle detached handle, or `undefined` to use `enclosing`
 * @param enclosing enclosing root state, or `null` outside a root
 * @param error missing-root error message
 * @returns attached state (`null` if unattached), or `enclosing` when no handle is given
 * @throws if neither a handle nor an enclosing root is present
 */
export const useRootOrEnclosing = <Root extends PopupRoot>(
	handle: PopupHandle<Root> | undefined,
	enclosing: Root | null,
	error: string,
): Root | null => {
	const attached = useHandleSelector(handle, (root) => root);
	if (handle) {
		return attached;
	}
	if (enclosing === null) {
		throw new Error(error);
	}
	return enclosing;
};

/**
 * keeps a handle attached to root state until unmount.
 *
 * @param handle handle passed to the root, if any
 * @param root current root state
 * @param isUnchanged skips updates when true; defaults to `Object.is`
 */
export const useAttachHandle = <Root extends PopupRoot>(
	handle: PopupHandle<Root> | undefined,
	root: Root,
	isUnchanged: (prev: Root, next: Root) => boolean = Object.is,
): void => {
	useLayoutEffect(() => {
		if (handle === undefined) {
			return;
		}
		const prev = PopupHandle.getRoot(handle);
		if (prev === null || !isUnchanged(prev, root)) {
			PopupHandle.attach(handle, root);
		}
	});
	useLayoutEffect(() => {
		if (handle === undefined) {
			return;
		}
		return () => {
			PopupHandle.attach(handle, null);
		};
	}, [handle]);
};
