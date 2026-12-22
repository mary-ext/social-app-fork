'use no memo'; // composition props usually invalidate the generated wrapper caches

import type { HTMLAttributes } from 'react';

import { dataAttributes } from '../data-attributes';
import { mergeProps } from '../merge-props';
import { type RenderProps, useRender } from '../render';
import { type TabValue, useRootContext } from './shared';

export type PanelProps = Omit<RenderProps<'div'>, 'id'> & {
	/** pairs the panel with the tab of the same value. */
	value: TabValue;
};

/**
 * shows content while its tab is selected.
 *
 * @param props value and element props
 * @returns the panel element; a `<div>` by default, or `null` while its tab isn't selected
 * @throws if rendered outside `Root`
 */
export const Panel = ({ render, ref, value, ...elementProps }: PanelProps) => {
	const { value: selected, orientation, getTabId, getPanelId } = useRootContext();
	const open = value === selected;

	const internalProps: HTMLAttributes<HTMLDivElement> = {
		role: 'tabpanel',
		id: getPanelId(value),
		tabIndex: 0,
		'aria-labelledby': getTabId(value),
	};

	const element = useRender({
		tag: 'div',
		render,
		refs: [ref],
		props: mergeProps<'div'>(dataAttributes({ orientation }), internalProps, elementProps),
	});

	return open ? element : null;
};
