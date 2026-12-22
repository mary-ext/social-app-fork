import { type DataAttributes, dataAttributes } from '../data-attributes';
import { createRequiredContext } from '../required-context';

export type ImageLoadingStatus = 'idle' | 'loading' | 'loaded' | 'error';

export type RootContextValue = {
	imageLoadingStatus: ImageLoadingStatus;
	setImageLoadingStatus: (status: ImageLoadingStatus) => void;
};

/** the enclosing avatar's state; the hook throws outside its provider. */
export const [RootContext, useRootContext] = createRequiredContext<RootContextValue>(
	'AvatarRootContext',
	`avatar parts require <Avatar.Root>`,
);

/**
 * @param status image loading status
 * @returns `data-loading` for idle/loading, `data-error` for error, or no attributes for loaded
 */
export const getImageAttributes = (status: ImageLoadingStatus): DataAttributes => {
	return dataAttributes({ loading: status === 'idle' || status === 'loading', error: status === 'error' });
};
