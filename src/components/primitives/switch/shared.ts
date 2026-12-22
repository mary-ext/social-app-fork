import type { ChangeDetails } from '../change-details';
import type { CheckedState, NativeInputState } from '../native-input';
import { createRequiredContext } from '../required-context';

export type CheckedChangeDetails = ChangeDetails<'none'>;

export type SwitchState = CheckedState & NativeInputState;

/** the enclosing switch's state; the hook throws outside its provider. */
export const [SwitchContext, useSwitchContext] = createRequiredContext<SwitchState>(
	'SwitchContext',
	`switch parts require <Switch.Root>`,
);
