import { createContext, type PropsWithChildren, useContext } from 'react';

import type { ModerationContext } from '@atcute/bluesky-moderation';

import { APP_LABELERS } from '#/lib/moderation/labelers';
import { toModerationContext } from '#/lib/moderation/preferences';
import { DEFAULT_LOGGED_OUT_LABEL_PREFERENCES } from '#/lib/preferences/const';

import { useLabelDefinitions } from '#/state/moderation/label-defs';
import { usePreferencesQuery } from '#/state/queries/preferences/preferences';
import { useSession } from '#/state/session';

export const moderationOptsContext = createContext<ModerationContext | undefined>(undefined);
moderationOptsContext.displayName = 'ModerationOptsContext';

export function useModerationOpts() {
	return useContext(moderationOptsContext);
}

export function Provider({ children }: PropsWithChildren<{}>) {
	const { currentAccount } = useSession();
	const prefs = usePreferencesQuery();
	const { labelDefs } = useLabelDefinitions();

	const userDid = currentAccount?.did;
	const moderationPrefs = prefs.data?.moderationPrefs;
	const value: ModerationContext | undefined = (() => {
		if (!moderationPrefs) {
			return undefined;
		}
		const labelers = moderationPrefs.labelers.length
			? moderationPrefs.labelers
			: APP_LABELERS.map((did) => ({
					did,
					labels: DEFAULT_LOGGED_OUT_LABEL_PREFERENCES,
				}));
		return toModerationContext({ ...moderationPrefs, labelers }, { viewerDid: userDid, labelDefs });
	})();

	return <moderationOptsContext.Provider value={value}>{children}</moderationOptsContext.Provider>;
}
