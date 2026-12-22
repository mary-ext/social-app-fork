import { createContext, type PropsWithChildren, useContext } from 'react';

import type { AppBskyLabelerDefs } from '@atcute/bluesky';
import type { InterpretedLabelMapping } from '@atcute/bluesky-moderation';
import type { Did } from '@atcute/lexicons';

import { useLabelDefinitionsQuery } from '#/state/queries/preferences/labelers';

interface StateContext {
	labelDefs: Record<Did, InterpretedLabelMapping>;
	labelers: AppBskyLabelerDefs.LabelerViewDetailed[];
}

const stateContext = createContext<StateContext>({
	labelDefs: {},
	labelers: [],
});
stateContext.displayName = 'LabelDefsStateContext';

export function Provider({ children }: PropsWithChildren<{}>) {
	const state = useLabelDefinitionsQuery();
	return <stateContext.Provider value={state}>{children}</stateContext.Provider>;
}

export function useLabelDefinitions() {
	return useContext(stateContext);
}
