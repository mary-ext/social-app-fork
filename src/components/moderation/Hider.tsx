import { createContext, type PropsWithChildren, type ReactNode, useContext } from 'react';

import type { Cover } from '@atcute/bluesky-moderation';

import { useCoverReveal } from './use-cover-reveal';

type Context = {
	isContentVisible: boolean;
	/** reveals the covered content. does nothing when the cover can't be overridden. */
	reveal: () => void;
};

const Context = createContext<Context | null>(null);
Context.displayName = 'HiderContext';

/** reads the enclosing {@link Outer}'s state. only valid below one. */
export const useHider = () => {
	const ctx = useContext(Context);
	if (!ctx) {
		throw new Error('useHider must be used within a Hider.Outer');
	}
	return ctx;
};

export function Outer({
	cover,
	allowOverride = !cover?.noOverride,
	children,
}: PropsWithChildren<{
	cover: Cover | null | undefined;
	/** whether the content can be revealed. defaults to what the cover permits. */
	allowOverride?: boolean;
}>) {
	const [isRevealed, setIsRevealed] = useCoverReveal(cover);

	const ctx = {
		isContentVisible: !cover || isRevealed,
		reveal: () => {
			if (allowOverride) {
				setIsRevealed(true);
			}
		},
	};

	return <Context.Provider value={ctx}>{children}</Context.Provider>;
}

export function Content({ children }: { children: ReactNode }) {
	const ctx = useHider();
	return ctx.isContentVisible ? children : null;
}

export function Mask({ children }: { children: ReactNode }) {
	const ctx = useHider();
	return ctx.isContentVisible ? null : children;
}
