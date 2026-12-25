'use no memo'; // composition props usually invalidate the generated wrapper caches

import { type DialogHTMLAttributes, type Ref, useCallback, useEffect, useRef } from 'react';

import { getReturnFocusChain } from '../focus';
import { mergeProps } from '../merge-props';
import { getOpenAttributes, useTransitionsSettled } from '../presence';
import { type RenderProps, useRender } from '../render';
import {
	getDialogProps,
	getTopModalSurface,
	isUnclaimedEscape,
	showModalInTopLayer,
	useModalSurface,
	useShownForContent,
} from '../top-layer';
import * as styles from './dialog.css';
import { useRootContext } from './shared';

export type ViewportProps = Omit<RenderProps<'dialog'>, 'ref'> & {
	ref?: Ref<HTMLDialogElement>;
};

/**
 * renders `Backdrop` and `Popup` in a full-screen top-layer modal, without a portal. backdrop and empty
 * viewport presses close it unless pointer dismissal is disabled. keep it untransformed for hosted toasts;
 * enable scrolling for content taller than the screen.
 *
 * @param props element props
 * @returns the viewport element; a `<dialog>` by default, or `null` while unmounted
 */
export const Viewport = (props: ViewportProps) => {
	const { mounted } = useRootContext();
	return mounted ? <MountedViewport {...props} /> : null;
};

const MountedViewport = ({ render, ref, children, ...elementProps }: ViewportProps) => {
	const {
		open,
		activeTrigger,
		viewportRef,
		backdropRef,
		returnFocusRef,
		disablePointerDismissal,
		setOpen,
		onTransitionSettled,
	} = useRootContext();
	const pressedOutsideRef = useRef(false);
	const shown = useShownForContent();

	// capture the opener before `showModal()` moves focus.
	const captureReturnFocus = useCallback(
		(el: HTMLDialogElement | null): void => {
			if (!open || !el || el.open) {
				return;
			}
			const opener = activeTrigger ?? document.activeElement;
			returnFocusRef.current =
				opener instanceof HTMLElement && opener !== document.body ? getReturnFocusChain(opener) : [];
		},
		[open, activeTrigger, returnFocusRef],
	);

	useTransitionsSettled(viewportRef, open, onTransitionSettled);
	// append hosted toasts after the deferred content.
	useModalSurface(viewportRef, open && shown);

	// browsers limit how many native close requests can be rejected, so claim Escape before it becomes one.
	useEffect(() => {
		if (!open) {
			return;
		}

		const onKeyDown = (event: KeyboardEvent) => {
			const viewport = viewportRef.current;
			if (
				!isUnclaimedEscape(event) ||
				getTopModalSurface() !== viewport ||
				// menus and selects are modal without being surfaces.
				viewport?.querySelector(':modal')
			) {
				return;
			}
			event.preventDefault();
			setOpen(false, { reason: 'escape-key', event });
		};

		// nested popups listen on the document and must get Escape first.
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [open, viewportRef, setOpen]);

	// toasts are outside the popup too, but must not dismiss the dialog.
	const isOutside = (target: EventTarget | null): boolean => {
		return (
			target === viewportRef.current || (target instanceof Node && !!backdropRef.current?.contains(target))
		);
	};

	const internalProps: DialogHTMLAttributes<HTMLDialogElement> = {
		...getDialogProps(open, (event) => setOpen(false, { reason: 'escape-key', event })),
		inert: !open,
		className: styles.viewport,
		children: shown ? children : null,
	};
	if (!disablePointerDismissal) {
		// wait for a complete outside press so drags that leave the popup don't dismiss.
		internalProps.onPointerDown = (event) => {
			pressedOutsideRef.current = event.button === 0 && isOutside(event.target);
		};
		internalProps.onClick = (event) => {
			if (pressedOutsideRef.current && isOutside(event.target)) {
				setOpen(false, { reason: 'outside-press', event: event.nativeEvent });
			}
			pressedOutsideRef.current = false;
		};
	}

	return useRender({
		tag: 'dialog',
		render,
		refs: [ref, viewportRef, captureReturnFocus, showModalInTopLayer(open)],
		// oxlint-disable-next-line react/refs -- the handlers only read refs when events fire
		props: mergeProps<'dialog'>(getOpenAttributes(open), internalProps, elementProps),
	});
};
