import type { ChangeDetails } from '../change-details';
import type { CheckedState, NativeInputState } from '../native-input';
import { createRequiredContext } from '../required-context';

export type ValueChangeDetails = ChangeDetails<'none'>;

export type GroupContextValue = {
	value: unknown;
	name: string;
	form: string | undefined;
	disabled: boolean;
	readOnly: boolean;
	required: boolean;
	/** increments on each selection attempt, including rejected changes. */
	revision: number;
	/**
	 * @param value requested value
	 * @param event event that caused the request
	 */
	setValue: (value: unknown, event: Event) => void;
};

/** the enclosing radio group's state; the hook throws outside its provider. */
export const [GroupContext, useGroupContext] = createRequiredContext<GroupContextValue>(
	'RadioGroupContext',
	`radios require <Radio.Group>`,
);

export type RadioState = CheckedState & NativeInputState;

/** the enclosing radio's state; the hook throws outside its provider. */
export const [RadioContext, useRadioContext] = createRequiredContext<RadioState>(
	'RadioContext',
	`radio parts require <Radio.Root>`,
);
