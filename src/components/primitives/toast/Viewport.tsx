'use no memo';

import { type HTMLAttributes, useEffect, useLayoutEffect, useRef } from 'react';

import { createPortal } from 'react-dom';

import { isMouseLike } from '#/lib/browser/input-modality';
import { useConstant } from '#/lib/hooks/use-constant';

import { dataAttributes } from '../data-attributes';
import { mergeProps } from '../merge-props';
import { type RenderProps, useRender } from '../render';
import { getTopModalSurface, moveKeepingAnimations, subscribeModalSurfaces } from '../top-layer';
import * as vars from './css-vars';
import { useProviderContext } from './shared';

export type ViewportProps = RenderProps<'div'> & {
	/** localized name of the region. */
	'aria-label': string;
};

/**
 * renders a polite live region in the top layer or inside the topmost registered modal. F6 focuses the newest
 * open toast.
 *
 * @param props element props
 * @returns the portaled viewport element; a `<div>` by default
 */
export const Viewport = ({ render, ref, ...elementProps }: ViewportProps) => {
	const { manager, toasts, expanded, setFocused, setHovering } = useProviderContext();
	const viewportRef = useRef<HTMLDivElement>(null);

	const frontmostHeight = toasts[0]?.height;

	// keep the portal target stable to avoid remounting toasts when the host moves.
	const host = useConstant(() => {
		const el = document.createElement('div');
		el.style.display = 'contents';
		return el;
	});

	useLayoutEffect(() => {
		const sync = () => {
			const viewport = viewportRef.current;
			if (!viewport) {
				return;
			}
			const surface = getTopModalSurface();
			const parent = surface ?? document.body;

			if (surface) {
				// override the closed popover's display so it stays visible inside the modal.
				viewport.style.display = 'block';
				if (viewport.matches(':popover-open')) {
					viewport.hidePopover();
				}
			}
			if (host.parentElement !== parent) {
				if (host.isConnected) {
					moveKeepingAnimations(parent, host);
				} else {
					parent.append(host);
				}
			}
			if (!surface) {
				viewport.style.removeProperty('display');
				// keep the empty live region visible so additions are announced.
				if (!viewport.matches(':popover-open')) {
					viewport.showPopover();
				}
			}
		};

		sync();
		const unsubscribe = subscribeModalSurfaces(sync);
		return () => {
			unsubscribe();
			host.remove();
		};
	}, [host]);

	useEffect(() => {
		const viewport = viewportRef.current;
		if (!viewport) {
			return;
		}

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'F6' && !viewport.contains(document.activeElement) && manager.focusFrontmost()) {
				event.preventDefault();
			}
		};

		// touch has no pointer leave; an outside touch collapses the stack.
		const onPointerDown = (event: PointerEvent) => {
			if (
				event.pointerType === 'touch' &&
				!(event.target instanceof Node && viewport.contains(event.target))
			) {
				setHovering(false);
			}
		};

		window.addEventListener('keydown', onKeyDown);
		document.addEventListener('pointerdown', onPointerDown, true);
		return () => {
			window.removeEventListener('keydown', onKeyDown);
			document.removeEventListener('pointerdown', onPointerDown, true);
		};
	}, [manager, setHovering]);

	const internalProps: HTMLAttributes<HTMLDivElement> = {
		popover: 'manual',
		role: 'region',
		tabIndex: -1,
		'aria-live': 'polite',
		'aria-atomic': false,
		'aria-relevant': 'additions text',
		onPointerEnter(event) {
			if (isMouseLike(event)) {
				setHovering(true);
			}
		},
		onPointerMove(event) {
			// pointer enter does not fire if the stack emptied under a resting pointer.
			if (isMouseLike(event) && !expanded) {
				setHovering(true);
			}
		},
		onPointerLeave(event) {
			if (isMouseLike(event)) {
				setHovering(false);
			}
		},
		onPointerDown(event) {
			if (event.pointerType === 'touch') {
				setHovering(true);
			}
		},
		onFocus(event) {
			const previous = event.relatedTarget;
			if (previous instanceof HTMLElement && !event.currentTarget.contains(previous)) {
				manager.setReturnFocus(previous);
			}
			if (event.target.matches(':focus-visible')) {
				setFocused(true);
			}
		},
		onBlur(event) {
			if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) {
				setFocused(false);
				// window blur keeps the toast active; only a real exit makes the target stale.
				if (!event.currentTarget.contains(document.activeElement)) {
					manager.setReturnFocus(undefined);
				}
			}
		},
		style: {
			[vars.frontmostHeight]: frontmostHeight ? `${frontmostHeight}px` : undefined,
		},
	};

	const element = useRender({
		tag: 'div',
		render,
		refs: [ref, viewportRef],
		props: mergeProps<'div'>(dataAttributes({ expanded }), internalProps, elementProps),
	});

	return createPortal(element, host);
};
