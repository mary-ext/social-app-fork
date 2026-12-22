import { type Context, createContext, useContext } from 'react';

/**
 * creates a context that parts can't be used without.
 *
 * @param name display name for developer tools
 * @param error message thrown outside a provider
 * @returns the context, and a hook that reads it and throws outside a provider
 */
export const createRequiredContext = <T>(
	name: string,
	error: string,
): [context: Context<T | null>, useRequiredContext: () => T] => {
	const context = createContext<T | null>(null);
	context.displayName = name;

	const useRequiredContext = (): T => {
		const value = useContext(context);
		if (value === null) {
			throw new Error(error);
		}
		return value;
	};

	return [context, useRequiredContext];
};
