import type { RefObject } from 'react';

import type { ChangeDetails } from '../change-details';
import { createRequiredContext } from '../required-context';

export type VisibleChangeReason = 'form-reset' | 'form-submit' | 'toggle-press';

export type VisibleChangeDetails = ChangeDetails<VisibleChangeReason>;

export type RootContextValue = {
	visible: boolean;
	disabled: boolean;
	inputId: string;
	inputRef: RefObject<HTMLInputElement | null>;
	/**
	 * @param visible requested visibility
	 * @param reason what caused the request
	 * @param event event that caused the request
	 * @returns whether the request was accepted
	 */
	setVisible: (visible: boolean, reason: VisibleChangeReason, event: Event) => boolean;
};

/** the enclosing password input's state; the hook throws outside its provider. */
export const [RootContext, useRootContext] = createRequiredContext<RootContextValue>(
	'PasswordInputRootContext',
	`password input parts require <PasswordInput.Root>`,
);
