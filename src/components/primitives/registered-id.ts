import { type Dispatch, type SetStateAction, useId, useLayoutEffect, useState } from 'react';

/** publishes the id of a mounted label, or `undefined` once it unmounts. */
export type SetRegisteredId = Dispatch<SetStateAction<string | undefined>>;

/**
 * tracks a label that may not be rendered, for ARIA attributes on the element it labels.
 *
 * @returns the mounted label's id, and a stable setter to pass to {@link useRegisterId}
 */
export const useRegisteredId = (): [id: string | undefined, setId: SetRegisteredId] => {
	return useState<string>();
};

/**
 * publishes an id while the calling part is mounted.
 *
 * @param setId setter from {@link useRegisteredId}, or `undefined` while the part renders nothing
 * @returns the id to put on the part's element
 */
export const useRegisterId = (setId: SetRegisteredId | undefined): string => {
	const id = useId();
	useLayoutEffect(() => {
		if (!setId) {
			return;
		}
		setId(id);
		return () => {
			// a replacement may have registered already.
			setId((current) => (current === id ? undefined : current));
		};
	}, [id, setId]);
	return id;
};
