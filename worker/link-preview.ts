import type { AppBskyFeedDefs } from '@atcute/bluesky';
import { Client, ok, simpleFetchHandler } from '@atcute/client';
import type { Did, ResourceUri } from '@atcute/lexicons';
import { type ActorIdentifier, isDid, isHandle, isRecordKey, type RecordKey } from '@atcute/lexicons/syntax';

const SITE_NAME = 'Bluesky';
const THEME_COLOR = '#006aff';
const LOGO_PATH = '/icon-192.png';

const UPSTREAM_CACHE_TTL = 300;
const UPSTREAM_TIMEOUT_MS = 5_000;
const DESCRIPTION_MAX = 300;

/** moderation labels that suppress link previews outright. */
const HIDING_LABELS = new Set(['!hide']);

/** user-agent patterns for link previewers that send `Sec-Fetch-Mode: navigate` (such as iMessage). */
const PREVIEWER_UA =
	/bot\b|bot\/|crawl|spider|facebookexternalhit|whatsapp|telegram|discord|slack|mastodon|bluesky|cardyb|iframely|embedly|skypeuripreview|vkshare|pinterest/i;

/** common web file extensions that look syntactically like handles in `/:actor`. */
const NON_HANDLE_EXT = /\.(?:ico|txt|xml|json|js|css|map|svg|png|jpe?g|webp|gif|woff2?|html?)$/i;

/** profile subroutes that take precedence over `/:actor/:rkey` in `src/routes.tsx`. */
const PROFILE_SUBROUTES = new Set([
	'feeds',
	'followers',
	'follows',
	'known-followers',
	'labels',
	'likes',
	'lists',
	'packs',
	'search',
]);

const appview = new Client({
	handler: simpleFetchHandler({
		service: 'https://public.api.bsky.app',
		fetch(input, init) {
			const timeout = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
			const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout;

			return fetch(input, {
				...init,
				cf: { cacheEverything: true, cacheTtl: UPSTREAM_CACHE_TTL },
				signal,
			});
		},
	}),
});

type PreviewRoute =
	| { kind: 'feed'; actor: ActorIdentifier; rkey: RecordKey }
	| { kind: 'list'; actor: ActorIdentifier; rkey: RecordKey }
	| { kind: 'pack'; actor: ActorIdentifier; rkey: RecordKey }
	| { kind: 'post'; actor: ActorIdentifier; rkey: RecordKey }
	| { kind: 'profile'; actor: ActorIdentifier };

interface PreviewImage {
	url: string;
	alt?: string;
}

interface Preview {
	type: 'article' | 'profile' | 'website';
	canonicalUri: ResourceUri;
	title: string;
	description?: string;
	large: boolean;
	images: PreviewImage[];
	publishedTime?: string;
	username?: string;
}

// #region helpers

const escapeAttr = (value: string): string => {
	return value.replace(/\r\n?|[&<>"'\n]/g, (match) => {
		switch (match) {
			case '&': {
				return '&amp;';
			}
			case '<': {
				return '&lt;';
			}
			case '>': {
				return '&gt;';
			}
			case '"': {
				return '&quot;';
			}
			case "'": {
				return '&#39;';
			}
			default: {
				return '&#10;';
			}
		}
	});
};

const metaProp = (property: string, content: string): string => {
	return `<meta property="${property}" content="${escapeAttr(content)}" />`;
};

const metaName = (name: string, content: string): string => {
	return `<meta name="${name}" content="${escapeAttr(content)}" />`;
};

const nameOf = (actor: { displayName?: string; handle: string }): string => {
	const display = actor.displayName?.trim();
	return display ? `${display} (@${actor.handle})` : `@${actor.handle}`;
};

const byCreator = (name: string | undefined, fallback: string, handle: string): string => {
	const trimmed = name?.trim();
	return `${trimmed || fallback} by @${handle}`;
};

const clip = (value: string | undefined): string | undefined => {
	const trimmed = value?.trim();
	if (!trimmed) {
		return undefined;
	}
	const points = Array.from(trimmed);
	if (points.length <= DESCRIPTION_MAX) {
		return trimmed;
	}
	return `${points
		.slice(0, DESCRIPTION_MAX - 1)
		.join('')
		.trimEnd()}…`;
};

const stringField = (record: Record<string, unknown>, key: string): string | undefined => {
	const value = record[key];
	return typeof value === 'string' ? value : undefined;
};

const isHidden = (...items: ({ labels?: { val: string }[] } | undefined)[]): boolean =>
	items.some((item) => item?.labels?.some((label) => HIDING_LABELS.has(label.val)));

const decodeSegment = (segment: string): string | undefined => {
	try {
		return decodeURIComponent(segment);
	} catch {
		return undefined;
	}
};

// #endregion

// #region route matching

const isActorSegment = (value: string): value is ActorIdentifier => {
	return isDid(value) || (isHandle(value) && !NON_HANDLE_EXT.test(value));
};

const parsePreviewRoute = (pathname: string): PreviewRoute | undefined => {
	const rawParts = pathname.split('/').filter(Boolean);
	if (rawParts.length === 0 || rawParts.length > 4) {
		return undefined;
	}

	const parts: string[] = [];
	for (const part of rawParts) {
		const decoded = decodeSegment(part);
		if (decoded === undefined) {
			return undefined;
		}

		parts.push(decoded);
	}

	const [p0, p1, p2, p3] = parts;

	// compat routes from bsky.app (`/profile/:actor` and `/profile/:actor/post/:rkey`).
	if (p0 === 'profile' && p1 && isActorSegment(p1)) {
		if (parts.length === 2) {
			return { kind: 'profile', actor: p1 };
		}
		if (parts.length === 4 && p2 === 'post' && p3 && isRecordKey(p3)) {
			return { kind: 'post', actor: p1, rkey: p3 };
		}
		return undefined;
	}

	if (!p0 || !isActorSegment(p0)) {
		return undefined;
	}

	if (parts.length === 1) {
		return { kind: 'profile', actor: p0 };
	}

	if (parts.length === 2 && p1 && !PROFILE_SUBROUTES.has(p1) && isRecordKey(p1)) {
		return { kind: 'post', actor: p0, rkey: p1 };
	}

	if (parts.length === 3 && p2 && isRecordKey(p2)) {
		switch (p1) {
			case 'feed': {
				return { kind: 'feed', actor: p0, rkey: p2 };
			}
			case 'list': {
				return { kind: 'list', actor: p0, rkey: p2 };
			}
			case 'pack': {
				return { kind: 'pack', actor: p0, rkey: p2 };
			}
		}
	}

	return undefined;
};

// #endregion

// #region preview resolution

const resolveDid = async (actor: ActorIdentifier): Promise<Did> => {
	if (isDid(actor)) {
		return actor;
	}

	const { did } = await ok(appview.get('com.atproto.identity.resolveHandle', { params: { handle: actor } }));

	return did;
};

/** extracts media owned by the post itself, ignoring media inside quoted posts. */
const postMediaOf = (embed: AppBskyFeedDefs.PostView['embed']): PreviewImage[] => {
	if (!embed) {
		return [];
	}

	switch (embed.$type) {
		case 'app.bsky.embed.images#view': {
			return embed.images.map((image) => ({
				url: image.fullsize,
				alt: image.alt || undefined,
			}));
		}
		case 'app.bsky.embed.video#view': {
			return embed.thumbnail ? [{ url: embed.thumbnail, alt: embed.alt || undefined }] : [];
		}
		case 'app.bsky.embed.external#view': {
			return embed.external.thumb ? [{ url: embed.external.thumb }] : [];
		}
		case 'app.bsky.embed.recordWithMedia#view': {
			return postMediaOf(embed.media);
		}
		default: {
			return [];
		}
	}
};

const fetchProfilePreview = async (actor: ActorIdentifier): Promise<Preview | undefined> => {
	const profile = await ok(appview.get('app.bsky.actor.getProfile', { params: { actor } }));
	if (isHidden(profile)) {
		return undefined;
	}

	const images: PreviewImage[] = [];
	let large = false;
	if (profile.banner) {
		images.push({ url: profile.banner });
		large = true;
	} else if (profile.avatar) {
		images.push({ url: profile.avatar });
	}

	return {
		type: 'profile',
		canonicalUri: `at://${profile.did}/app.bsky.actor.profile/self`,
		title: nameOf(profile),
		description: clip(profile.description),
		large,
		images,
		username: profile.handle,
	};
};

const fetchPostPreview = async (actor: ActorIdentifier, rkey: RecordKey): Promise<Preview | undefined> => {
	const data = await ok(
		appview.get('app.bsky.feed.getPostThread', {
			params: {
				depth: 0,
				parentHeight: 0,
				uri: `at://${actor}/app.bsky.feed.post/${rkey}`,
			},
		}),
	);

	if (data.thread.$type !== 'app.bsky.feed.defs#threadViewPost') {
		return undefined;
	}

	const { post } = data.thread;
	if (isHidden(post, post.author)) {
		return undefined;
	}

	const media = postMediaOf(post.embed);
	const images = media.length > 0 ? media : post.author.avatar ? [{ url: post.author.avatar }] : [];

	return {
		type: 'article',
		canonicalUri: post.uri,
		title: nameOf(post.author),
		description: clip(stringField(post.record, 'text')),
		large: media.length > 0,
		images,
		publishedTime: stringField(post.record, 'createdAt') ?? post.indexedAt,
		username: post.author.handle,
	};
};

const fetchFeedPreview = async (actor: ActorIdentifier, rkey: RecordKey): Promise<Preview | undefined> => {
	const did = await resolveDid(actor);
	const { view } = await ok(
		appview.get('app.bsky.feed.getFeedGenerator', {
			params: { feed: `at://${did}/app.bsky.feed.generator/${rkey}` },
		}),
	);

	if (isHidden(view, view.creator)) {
		return undefined;
	}

	return {
		type: 'website',
		canonicalUri: view.uri,
		title: byCreator(view.displayName, 'Feed', view.creator.handle),
		description: clip(view.description),
		large: false,
		images: view.avatar ? [{ url: view.avatar }] : [],
	};
};

const fetchListPreview = async (actor: ActorIdentifier, rkey: RecordKey): Promise<Preview | undefined> => {
	const did = await resolveDid(actor);
	const { list } = await ok(
		appview.get('app.bsky.graph.getList', {
			params: { limit: 1, list: `at://${did}/app.bsky.graph.list/${rkey}` },
		}),
	);

	if (isHidden(list, list.creator)) {
		return undefined;
	}

	return {
		type: 'website',
		canonicalUri: list.uri,
		title: byCreator(list.name, 'List', list.creator.handle),
		description: clip(list.description),
		large: false,
		images: list.avatar ? [{ url: list.avatar }] : [],
	};
};

const fetchStarterPackPreview = async (
	actor: ActorIdentifier,
	rkey: RecordKey,
): Promise<Preview | undefined> => {
	const did = await resolveDid(actor);
	const { starterPack } = await ok(
		appview.get('app.bsky.graph.getStarterPack', {
			params: { starterPack: `at://${did}/app.bsky.graph.starterpack/${rkey}` },
		}),
	);

	if (isHidden(starterPack, starterPack.creator)) {
		return undefined;
	}

	return {
		type: 'website',
		canonicalUri: starterPack.uri,
		title: byCreator(stringField(starterPack.record, 'name'), 'Starter Pack', starterPack.creator.handle),
		description: clip(stringField(starterPack.record, 'description')),
		large: false,
		images: starterPack.creator.avatar ? [{ url: starterPack.creator.avatar }] : [],
	};
};

const fetchPreview = (route: PreviewRoute): Promise<Preview | undefined> => {
	switch (route.kind) {
		case 'profile': {
			return fetchProfilePreview(route.actor);
		}
		case 'post': {
			return fetchPostPreview(route.actor, route.rkey);
		}
		case 'feed': {
			return fetchFeedPreview(route.actor, route.rkey);
		}
		case 'list': {
			return fetchListPreview(route.actor, route.rkey);
		}
		case 'pack': {
			return fetchStarterPackPreview(route.actor, route.rkey);
		}
	}
};

// #endregion

// #region HTML rewriting

const buildHeadTags = (url: URL, preview: Preview | undefined): string => {
	const tags: string[] = [
		metaProp('og:site_name', SITE_NAME),
		metaProp('og:logo', `${url.origin}${LOGO_PATH}`),
	];

	if (!preview) {
		tags.push(metaProp('og:type', 'website'), metaProp('og:title', SITE_NAME));
		return tags.join('\n\t\t');
	}

	tags.push(
		metaProp('og:type', preview.type),
		metaProp('og:url', `${url.origin}${url.pathname}`),
		metaProp('og:title', preview.title),
		metaName('twitter:title', preview.title),
		metaName('at:canonical', preview.canonicalUri),
	);

	if (preview.username) {
		tags.push(metaProp('profile:username', preview.username));
	}
	if (preview.publishedTime) {
		tags.push(metaProp('article:published_time', preview.publishedTime));
	}
	if (preview.description) {
		tags.push(
			metaName('description', preview.description),
			metaProp('og:description', preview.description),
			metaName('twitter:description', preview.description),
		);
	}

	for (const image of preview.images) {
		tags.push(metaProp('og:image', image.url));
		if (image.alt) {
			tags.push(metaProp('og:image:alt', image.alt));
		}
	}
	if (preview.images[0]) {
		tags.push(metaName('twitter:image', preview.images[0].url));
	}

	tags.push(metaName('twitter:card', preview.large ? 'summary_large_image' : 'summary'));

	return tags.join('\n\t\t');
};

const rewriteShell = (page: Response, url: URL, preview: Preview | undefined): Response => {
	const headTags = buildHeadTags(url, preview);

	const rewriter = new HTMLRewriter()
		.on('head > meta[name="theme-color"]', {
			element(element) {
				// only set on previewer responses so browsers keep their dynamic theme color.
				element.setAttribute('content', THEME_COLOR);
			},
		})
		.on('head > title', {
			element(element) {
				if (preview) {
					element.setInnerContent(`${preview.title} — ${SITE_NAME}`);
				}
				element.after(`\n\t\t${headTags}`, { html: true });
			},
		});

	const transformed = rewriter.transform(page);
	return new Response(transformed.body, {
		status: 200,
		headers: {
			'cache-control': 'public, max-age=0, must-revalidate',
			'content-type': 'text/html; charset=utf-8',
		},
	});
};

// #endregion

/**
 * serves static assets directly for browser visits, and rewrites the SPA shell with OpenGraph, Twitter Card,
 * and `at:canonical` metadata for link previewers.
 *
 * @param request incoming HTTP request
 * @param assets static assets binding
 * @returns the asset response or rewritten HTML preview response
 */
export const serveWithLinkPreview = async (request: Request, assets: Fetcher): Promise<Response> => {
	if (request.method !== 'GET') {
		return assets.fetch(request);
	}

	if (request.headers.get('sec-fetch-mode') === 'navigate') {
		const ua = request.headers.get('user-agent');
		if (!ua || !PREVIEWER_UA.test(ua)) {
			return assets.fetch(request);
		}
	}

	const asset = await assets.fetch(request);
	const isHtml = asset.headers.get('content-type')?.startsWith('text/html') ?? false;
	const isRedirect = asset.status >= 300 && asset.status < 400 && asset.headers.has('location');
	if (!isHtml && !isRedirect) {
		return asset;
	}

	const url = new URL(request.url);
	let page = asset;
	if (!isHtml) {
		// avoid redirect loops on paths like encoded DIDs by loading the SPA shell directly.
		await asset.body?.cancel().catch(() => {});
		page = await assets.fetch(new Request(new URL('/', url)));
	}

	const route = parsePreviewRoute(url.pathname);
	let preview: Preview | undefined;
	if (route) {
		try {
			preview = await fetchPreview(route);
		} catch {
			// upstream unavailable or record missing; fall back to default site metadata.
		}
	}

	return rewriteShell(page, url, preview);
};
