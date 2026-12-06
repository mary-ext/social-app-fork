import type { AnyProfileView } from '@atcute/bluesky';
import { type Client, ok } from '@atcute/client';
import type { Did, Handle, ResourceUri } from '@atcute/lexicons';
import {
	isDid,
	isPublicResourceUri,
	type ParsedPublicResourceUri,
	parsePublicResourceUri,
} from '@atcute/lexicons/syntax';

import { type QueryClient, queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';

import { STALE } from '#/lib/query/const';

import { useUnstableProfileViewCache } from '#/state/queries/profile/unstable-cache';
import { getClients } from '#/state/session';

const RQKEY_ROOT = 'resolved-did';
const RQKEY = (didOrHandle: string) => [RQKEY_ROOT, didOrHandle];

const resolvedDidQueryOptions = (
	appview: Client,
	getUnstableProfile: (didOrHandle: string) => AnyProfileView | undefined,
	didOrHandle: string | undefined,
) =>
	queryOptions({
		staleTime: STALE.HOURS.ONE,
		queryKey: RQKEY(didOrHandle ?? ''),
		queryFn: async ({ signal }): Promise<Did> => {
			// `enabled` gates the query on `didOrHandle`, so this only fires if that gate is ever removed
			if (!didOrHandle) {
				throw new Error('resolved-did: query ran without an identifier');
			}
			// return the DID unchanged when already resolved.
			if (isDid(didOrHandle)) {
				return didOrHandle;
			}

			const res = await ok(
				appview.get('com.atproto.identity.resolveHandle', {
					signal,
					// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the `did:` check above leaves the handle branch; the appview rejects bad handles
					params: { handle: didOrHandle as Handle },
				}),
			);
			return res.did;
		},
		initialData: () => {
			// return no initial data without an identifier.
			if (!didOrHandle) {
				return;
			}
			if (isDid(didOrHandle)) {
				return didOrHandle;
			}
			const profile = getUnstableProfile(didOrHandle);
			return profile?.did;
		},
		enabled: !!didOrHandle,
	});

/** rebuilds a parsed at-uri against the repo's did, keeping whichever segments the original carried. */
const canonicalize = (did: Did, urip: ParsedPublicResourceUri): ResourceUri => {
	if (urip.collection === undefined) {
		return `at://${did}`;
	}
	if (urip.rkey === undefined) {
		return `at://${did}/${urip.collection}`;
	}
	return `at://${did}/${urip.collection}/${urip.rkey}`;
};

export function useResolveUriQuery(uri: string | undefined) {
	const urip = uri && isPublicResourceUri(uri) ? parsePublicResourceUri(uri) : undefined;
	const host = urip?.repo;

	const { appview } = getClients();
	const { getUnstableProfile } = useUnstableProfileViewCache();

	return useQuery({
		...resolvedDidQueryOptions(appview, getUnstableProfile, host),
		select: (did) => ({
			did,
			uri: urip && canonicalize(did, urip),
		}),
	});
}

export function useResolveDidQuery(didOrHandle: string | undefined) {
	const { appview } = getClients();
	const { getUnstableProfile } = useUnstableProfileViewCache();

	return useQuery(resolvedDidQueryOptions(appview, getUnstableProfile, didOrHandle));
}

/** @returns a DID resolution prefetcher. */
export function usePrefetchResolveDidQuery() {
	const queryClient = useQueryClient();
	const { appview } = getClients();
	const { getUnstableProfile } = useUnstableProfileViewCache();

	return async (didOrHandle: string) => {
		await queryClient.prefetchQuery(resolvedDidQueryOptions(appview, getUnstableProfile, didOrHandle));
	};
}

export function precacheResolvedUri(queryClient: QueryClient, handle: string, did: string) {
	// seed both keys so navigation by either identifier resolves from cache;
	// links default to DID, but handle-based entry points still benefit
	queryClient.setQueryData<string>(RQKEY(handle), did);
	queryClient.setQueryData<string>(RQKEY(did), did);
}
