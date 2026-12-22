import { unwrapEmbed, type AppBskyFeedDefs } from '@atcute/bluesky';
import { type ModerationDecision, resolveContent } from '@atcute/bluesky-moderation';

import { getPostRecord } from '#/lib/api/record-casts';

export const POST_META_NO_CONTENT_OFFSET = { paddingTop: 8 };
export const POST_EMBED_NO_CONTENT_OFFSET = { paddingTop: 6 };

export function maybeApplyGalleryOffsetStyles({
	moderation,
	post,
}: {
	moderation: ModerationDecision;
	post: AppBskyFeedDefs.PostView;
}) {
	const record = getPostRecord(post);

	if (record.text) {
		return;
	}

	const { media } = unwrapEmbed(post.embed);

	let hasImages = false;
	if (media) {
		switch (media.$type) {
			case 'app.bsky.embed.images#view': {
				hasImages = media.images.length > 1;
				break;
			}
			case 'app.bsky.embed.gallery#view': {
				hasImages = media.items.length > 1;
				break;
			}
		}
	}

	if (!hasImages) {
		return;
	}

	const modui = resolveContent(moderation, 'list');

	if (modui.cover || modui.media || modui.alerts.length > 0 || modui.informs.length > 0) {
		return;
	}

	return {
		embed: POST_EMBED_NO_CONTENT_OFFSET,
		meta: POST_META_NO_CONTENT_OFFSET,
	};
}
