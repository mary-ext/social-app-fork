'use no memo'; // composition props usually invalidate the generated wrapper caches

import { useRegisterId } from '../registered-id';
import { type RenderProps, useRender } from '../render';
import { useRootContext } from './shared';

export type TitleProps = RenderProps<'h2'>;

/**
 * names the dialog.
 *
 * @param props element props
 * @returns the title element; an `<h2>` by default
 */
export const Title = ({ render, ref, ...elementProps }: TitleProps) => {
	const { setTitleId } = useRootContext();
	const id = useRegisterId(setTitleId);

	return useRender({
		tag: 'h2',
		render,
		refs: [ref],
		props: { ...elementProps, id },
	});
};
