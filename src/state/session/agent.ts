import { type Client, ok } from '@atcute/client';

import { type Clients, createOAuthClients, createPublicClients } from './clients';
import { configureModerationForAccount, configureModerationForGuest } from './labelers';
import { finalizeAuthorization, getSession, getStoredSession, OAuthUserAgent, type Session } from './oauth';
import type { SessionAccount } from './types';

export class InactiveAccountError extends Error {
	account: SessionAccount;
	status: string | undefined;

	constructor(account: SessionAccount, status: string | undefined) {
		super(`Account is not active${status ? `: ${status}` : ''}`);
		this.account = account;
		this.status = status;
	}
}

/**
 * Builds the logged-out client set, configuring guest moderation (app labelers) as a side effect.
 *
 * @returns the public client set.
 */
export function createGuestClients(): Clients {
	configureModerationForGuest();
	return createPublicClients();
}

/**
 * Fetches the signed-in account's state from its PDS via `com.atproto.server.getSession`.
 *
 * @param pds the session's PDS client.
 * @returns the account's DID and handle.
 * @throws {InactiveAccountError} if the account is deactivated or taken down.
 */
async function refreshSession(pds: Client): Promise<SessionAccount> {
	const data = await ok(pds.get('com.atproto.server.getSession', { params: {} }));
	const account: SessionAccount = { did: data.did, handle: data.handle };
	if (data.active === false || data.status) {
		throw new InactiveAccountError(account, data.status);
	}
	return account;
}

/**
 * Builds the OAuth client set for a session, validates it against the PDS, and applies moderation config.
 *
 * @param session the finalized/resumed OAuth session.
 * @returns the account and its client set.
 */
async function prepareOAuthSession(session: Session): Promise<{ account: SessionAccount; clients: Clients }> {
	const oauthAgent = new OAuthUserAgent(session);
	const clients = createOAuthClients(oauthAgent);
	const account = await refreshSession(clients.pds!);
	configureModerationForAccount(account);
	return { account, clients };
}

/**
 * Finalizes an OAuth authorization redirect into a validated, moderation-configured session.
 *
 * @param params the OAuth callback query parameters.
 * @returns the signed-in account and its client set.
 */
export async function createOAuthSession(params: URLSearchParams) {
	const { session } = await finalizeAuthorization(params);
	return prepareOAuthSession(session);
}

/**
 * Resumes a stored OAuth session and validates it against the PDS.
 *
 * @param storedAccount the persisted account to resume.
 * @returns the account and its client set.
 */
export async function resumeOAuthSession(storedAccount: SessionAccount) {
	const session = await getSession(storedAccount.did);
	return prepareOAuthSession(session);
}

/**
 * resumes a stored OAuth session without a network round trip.
 *
 * @param storedAccount the persisted account to resume.
 * @returns the client set and a validate callback that confirms the session against the server, or undefined
 *   if no session is stored for the account.
 */
export function optimisticOAuthSession(
	storedAccount: SessionAccount,
): { clients: Clients; validate: () => Promise<SessionAccount> } | undefined {
	const session = getStoredSession(storedAccount.did);
	if (session === undefined) {
		return undefined;
	}
	const clients = createOAuthClients(new OAuthUserAgent(session));
	configureModerationForAccount(storedAccount);
	return {
		clients,
		validate: () => refreshSession(clients.pds!),
	};
}
