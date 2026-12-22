'use no memo';

import { useRegisterId } from '../registered-id';
import { type RenderProps, useRender } from '../render';
import { useRootContext } from './shared';

export type TitleProps = RenderProps<'h2'>;

/**
 * sets the toast's accessible name, using children or the toast's `title`.
 *
 * @param props element props
 * @returns an `<h2>` by default, or `null` for nullish, false, or empty-string content
 */
export const Title = ({ render, ref, children, ...elementProps }: TitleProps) => {
	const { toast, setTitleId } = useRootContext();
	const content = children ?? toast.title;
	const present = content != null && content !== false && content !== '';
	const id = useRegisterId(present ? setTitleId : undefined);

	const element = useRender({
		tag: 'h2',
		render,
		refs: [ref],
		props: { ...elementProps, id, children: content },
	});

	return present ? element : null;
};
