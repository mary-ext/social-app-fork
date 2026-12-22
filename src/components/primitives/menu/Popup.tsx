'use no memo'; // composition props usually invalidate the generated wrapper caches

import { type HTMLAttributes, useRef } from 'react';

import { useConstant } from '#/lib/hooks/use-constant';

import { focusWithVisibility } from '../focus';
import { createTypeahead, getListItems, getListNavigationProps } from '../list-navigation';
import { mergeProps } from '../merge-props';
import { getOpenAttributes } from '../presence';
import { type RenderProps, useRender } from '../render';
import { isUnclaimedEscape, useModalFocus } from '../top-layer';
import { useRootContext } from './shared';

export type PopupProps = RenderProps<'div'>;

/**
 * renders a menu. keyboard opens focus the first or last item; other opens focus the menu. closing restores
 * trigger focus unless focus moved elsewhere. Tab moves past the trigger; Shift+Tab returns to it.
 *
 * @param props element props; an `aria-label` replaces the trigger as the menu's name
 * @returns the menu element; a `<div>` by default
 */
export const Popup = ({ render, ref, ...elementProps }: PopupProps) => {
	const ctx = useRootContext();
	const { open, setOpen } = ctx;
	const popupRef = useRef<HTMLDivElement | null>(null);
	const typeahead = useConstant(createTypeahead);

	useModalFocus(open, ctx.positionerRef, {
		initial() {
			const popup = popupRef.current;
			if (!popup) {
				return;
			}
			if (ctx.openEntry !== null) {
				const items = getListItems(popup);
				const entry = ctx.openEntry === 'first' ? items[0] : items.at(-1);
				if (entry) {
					entry.focus();
					return;
				}
			}
			// `showModal()` may have already focused the popup with a focus ring.
			focusWithVisibility(popup, {
				preventScroll: true,
				focusVisible: ctx.openMethodRef.current === 'keyboard',
			});
		},
		final() {
			const trigger = ctx.activeTrigger;
			if (trigger) {
				focusWithVisibility(trigger, {
					preventScroll: true,
					focusVisible: ctx.closeMethodRef.current === 'keyboard',
				});
			}
		},
	});

	const navigationProps = getListNavigationProps({ loop: true, typeahead });

	const internalProps: HTMLAttributes<HTMLDivElement> = {
		id: ctx.popupId,
		role: 'menu',
		'aria-labelledby':
			elementProps['aria-label'] === undefined ? (ctx.activeTriggerId ?? undefined) : undefined,
		...navigationProps,
		onKeyDown(event) {
			switch (event.key) {
				case 'Escape': {
					if (!isUnclaimedEscape(event.nativeEvent)) {
						return;
					}
					// prevent Escape from also closing an enclosing dialog.
					event.preventDefault();
					setOpen(false, { reason: 'escape-key', event: event.nativeEvent });
					return;
				}
				case 'Tab': {
					// let Tab advance from the restored trigger focus; keep Shift+Tab on the trigger.
					const closed = setOpen(false, { reason: 'focus-out', event: event.nativeEvent });
					if (event.shiftKey || !closed) {
						event.preventDefault();
					}
					return;
				}
			}
			navigationProps.onKeyDown(event);
		},
	};

	return useRender({
		tag: 'div',
		render,
		refs: [ref, popupRef],
		props: mergeProps<'div'>(getOpenAttributes(open), internalProps, elementProps),
	});
};
