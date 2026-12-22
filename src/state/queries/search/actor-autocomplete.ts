import type { AnyProfileView, AppBskyActorDefs } from '@atcute/bluesky';
import type { ModerationContext } from '@atcute/bluesky-moderation';
import { ok } from '@atcute/client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { isActorSuggestable } from '#/lib/moderation/actor-suggestions';
import { STALE } from '#/lib/query/const';

import { useModerationOpts } from '#/state/moderation/moderation-opts';
import { getClients } from '#/state/session';

const RQKEY_ROOT = 'actor-autocomplete';
const RQKEY = (prefix: string) => [RQKEY_ROOT, prefix];

export function useActorAutocompleteQuery(prefix: string, maintainData?: boolean, limit?: number) {
	const moderationOpts = useModerationOpts();
	const { appview } = getClients();

	let normalizedPrefix = prefix.toLowerCase().trim();
	if (normalizedPrefix.endsWith('.')) {
		// preserve matches while the user types a trailing dot.
		normalizedPrefix = normalizedPrefix.slice(0, -1);
	}

	return useQuery<AppBskyActorDefs.ProfileViewBasic[]>({
		queryKey: RQKEY(normalizedPrefix || ''),
		staleTime: STALE.MINUTES.ONE,
		async queryFn({ signal }) {
			if (!normalizedPrefix) {
				return [];
			}
			const data = await ok(
				appview.get('app.bsky.actor.searchActorsTypeahead', {
					signal,
					params: { limit: limit || 8, q: normalizedPrefix },
				}),
			);
			return data.actors;
		},
		placeholderData: maintainData ? keepPreviousData : undefined,
		select: (data: AppBskyActorDefs.ProfileViewBasic[]) => {
			return computeSuggestions({
				q: normalizedPrefix,
				searched: data,
				moderationOpts,
			});
		},
	});
}

/**
 * query actor suggestions for search bar autocomplete. returns the current user when the query is empty.
 *
 * @param limit max suggestions to request
 * @param query search query or handle fragment
 * @param self profile to return when the query is empty
 * @returns moderated suggestion list query
 */
export function useSearchActorAutocompleteQuery({
	limit,
	query,
	self,
}: {
	limit: number;
	query: string;
	self: AnyProfileView | undefined;
}) {
	const moderationOpts = useModerationOpts();
	const { appview } = getClients();

	let normalizedPrefix = query.toLowerCase().trim();
	if (normalizedPrefix.endsWith('.')) {
		// preserve matches while the user types a trailing dot.
		normalizedPrefix = normalizedPrefix.slice(0, -1);
	}

	return useQuery<AnyProfileView[]>({
		queryKey: [RQKEY_ROOT, 'search', self?.did ?? null, normalizedPrefix],
		staleTime: STALE.MINUTES.ONE,
		async queryFn({ signal }) {
			if (!normalizedPrefix) {
				return self ? [self] : [];
			}
			const data = await ok(
				appview.get('app.bsky.actor.searchActorsTypeahead', {
					signal,
					params: { limit, q: normalizedPrefix },
				}),
			);
			return data.actors;
		},
		placeholderData: keepPreviousData,
		select: (data: AnyProfileView[]) =>
			computeSuggestions({
				q: normalizedPrefix,
				searched: data,
				moderationOpts,
			}),
	});
}

function computeSuggestions<T extends AnyProfileView>({
	q,
	searched = [],
	moderationOpts,
}: {
	q?: string;
	searched?: T[];
	moderationOpts: ModerationContext | undefined;
}): T[] {
	const items: T[] = [];
	for (const item of searched) {
		if (!items.find((item2) => item2.handle === item.handle)) {
			items.push(item);
		}
	}
	return items.filter((profile) => isActorSuggestable(profile, q, moderationOpts));
}
