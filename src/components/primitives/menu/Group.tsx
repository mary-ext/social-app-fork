'use no memo'; // composition props usually invalidate the generated wrapper caches

import { mergeProps } from '../merge-props';
import { useRegisteredId } from '../registered-id';
import { type RenderProps, useRender } from '../render';
import { GroupContext } from './shared';

export type GroupProps = RenderProps<'div'>;

/**
 * groups related items, named by an optional `GroupLabel`.
 *
 * @param props element props
 * @returns the group element; a `<div>` by default
 */
export const Group = ({ render, ref, ...elementProps }: GroupProps) => {
	const [labelId, setLabelId] = useRegisteredId();

	const element = useRender({
		tag: 'div',
		render,
		refs: [ref],
		props: mergeProps<'div'>({ role: 'group', 'aria-labelledby': labelId }, elementProps),
	});

	return <GroupContext value={setLabelId}>{element}</GroupContext>;
};
