'use no memo'; // composition props usually invalidate the generated wrapper caches

import { useRegisterId } from '../registered-id';
import { type RenderProps, useRender } from '../render';
import { useRootContext } from './shared';

export type DescriptionProps = RenderProps<'p'>;

/**
 * describes the dialog.
 *
 * @param props element props
 * @returns the description element; a `<p>` by default
 */
export const Description = ({ render, ref, ...elementProps }: DescriptionProps) => {
	const { setDescriptionId } = useRootContext();
	const id = useRegisterId(setDescriptionId);

	return useRender({
		tag: 'p',
		render,
		refs: [ref],
		props: { ...elementProps, id },
	});
};
