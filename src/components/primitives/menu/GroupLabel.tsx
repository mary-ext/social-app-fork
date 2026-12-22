'use no memo'; // composition props usually invalidate the generated wrapper caches

import { mergeProps } from '../merge-props';
import { useRegisterId } from '../registered-id';
import { type RenderProps, useRender } from '../render';
import { useGroupContext } from './shared';

export type GroupLabelProps = RenderProps<'div'>;

/**
 * names the enclosing group.
 *
 * @param props element props
 * @returns the label element; a `<div>` by default
 */
export const GroupLabel = ({ render, ref, ...elementProps }: GroupLabelProps) => {
	const id = useRegisterId(useGroupContext());

	return useRender({
		tag: 'div',
		render,
		refs: [ref],
		props: mergeProps<'div'>({ id }, elementProps),
	});
};
