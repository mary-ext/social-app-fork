import type { SetRegisteredId } from '../registered-id';
import { createRequiredContext } from '../required-context';
import type { ToastManager, ToastObject } from './manager';

export type ToastPlacement = {
	/** zero-based position among non-closing toasts; closing toasts keep their queue position. */
	index: number;
	/** sum of the heights of the toasts in front of this one, in px. */
	offsetY: number;
};

export type ProviderContextValue = {
	manager: ToastManager;
	toasts: readonly ToastObject[];
	placements: ReadonlyMap<string, ToastPlacement>;
	/** whether the stack is expanded by hover or keyboard focus. */
	expanded: boolean;
	setHovering: (hovering: boolean) => void;
	setFocused: (focused: boolean) => void;
};

/** the enclosing provider's state; the hook throws outside its provider. */
export const [ProviderContext, useProviderContext] = createRequiredContext<ProviderContextValue>(
	'ToastProviderContext',
	`toast parts require <Toast.Provider>`,
);

export type RootContextValue = {
	toast: ToastObject;
	expanded: boolean;
	behind: boolean;
	setTitleId: SetRegisteredId;
};

/** the enclosing toast's state; the hook throws outside its provider. */
export const [RootContext, useRootContext] = createRequiredContext<RootContextValue>(
	'ToastRootContext',
	`toast parts require <Toast.Root>`,
);

/**
 * @param toasts toasts, newest first
 * @returns stacking placement for each toast
 */
export const getPlacements = (toasts: readonly ToastObject[]): Map<string, ToastPlacement> => {
	const placements = new Map<string, ToastPlacement>();
	let visible = 0;
	let offsetY = 0;
	for (const [domIndex, toast] of toasts.entries()) {
		const ending = toast.transitionStatus === 'ending';
		placements.set(toast.id, { index: ending ? domIndex : visible, offsetY });
		offsetY += toast.height ?? 0;
		if (!ending) {
			visible++;
		}
	}
	return placements;
};
