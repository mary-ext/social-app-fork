import { networkConfirmed, networkLost, sessionDropped } from '#/state/events';

import { isSessionRejectedError, type OAuthUserAgent } from './oauth';

/** fetch handler shape shared by the OAuth agent and `@atcute/client`. */
export type FetchHandler = (this: void, url: string, init: RequestInit) => Promise<Response>;

/** emits network state events around a fetch handler. */
export function withNetworkEvents(fetchFn: FetchHandler): FetchHandler {
	return async (url, init) => {
		const signal = init.signal;

		try {
			const response = await fetchFn(url, init);
			networkConfirmed.emit();
			return response;
		} catch (e) {
			// fetch reports network failures as TypeError; token refreshes can throw for other reasons.
			if (!signal?.aborted && e instanceof TypeError) {
				networkLost.emit();
			}

			throw e;
		}
	};
}

/** builds the authenticated XRPC fetch handler and reports token failures. */
export function createOAuthFetchHandler(oauthAgent: OAuthUserAgent): FetchHandler {
	let dropped = false;
	const drop = (): void => {
		if (!dropped) {
			dropped = true;
			sessionDropped.emit();
		}
	};

	return withNetworkEvents(async (url, init) => {
		let response: Response;
		try {
			response = await oauthAgent.handle(url, init);
		} catch (e) {
			// expired tokens are refreshed before the request is sent, so a failed refresh throws.
			if (isSessionRejectedError(e)) {
				drop();
			}
			throw e;
		}
		// for tokens rejected before they expire, a dead session returns the original 401 instead.
		if (isInvalidTokenResponse(response)) {
			drop();
		}
		return response;
	});
}

function isInvalidTokenResponse(response: Response): boolean {
	if (response.status !== 401) {
		return false;
	}
	const auth = response.headers.get('www-authenticate');
	return (
		auth != null &&
		(auth.startsWith('Bearer ') || auth.startsWith('DPoP ')) &&
		auth.includes('error="invalid_token"')
	);
}
