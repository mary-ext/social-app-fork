import type { CSSProperties, ReactNode } from 'react';

import type { AppBskyFeedDefs } from '@atcute/bluesky';
import { type ModerationDecision, resolveContent } from '@atcute/bluesky-moderation';

import type { PostNumbering } from '#/lib/api/post-numbering';
import type { Richtext } from '#/lib/rich-text';

import { ClampedPostText } from '#/components/ClampedPostText';
import { ContentHider } from '#/components/moderation/ContentHider';
import { PostAlerts } from '#/components/moderation/PostAlerts';
import { Embed, PostEmbedViewContext } from '#/components/Post/Embed';
import { PostNumberBlock } from '#/components/PostNumber';

import * as css from './PostContent.css';

/**
 * moderation-gated post body showing alert pills, rich text (with a show-more clamp), and embeds behind a
 * content hider.
 *
 * @param displayContext the display context ('list' or 'view') of the post surface.
 */
function PostContent({
	post,
	richText,
	postNumbering,
	moderation,
	displayContext,
	onOpenEmbed,
	embedStyle,
}: {
	post: AppBskyFeedDefs.PostView;
	richText: Richtext;
	postNumbering?: PostNumbering;
	moderation: ModerationDecision;
	/** Which moderation surface to gate against: the feed list vs. a focused post view. */
	displayContext: 'list' | 'view';
	onOpenEmbed?: () => void;
	/** Style applied to the embed wrapper div. */
	embedStyle?: CSSProperties;
}): ReactNode {
	const modui = resolveContent(moderation, displayContext);

	let text: ReactNode;
	if (richText.text) {
		text = (
			<ClampedPostText authorHandle={post.author.handle} postNumbering={postNumbering} richText={richText} />
		);
	} else if (postNumbering) {
		text = <PostNumberBlock value={postNumbering} />;
	}

	return (
		<ContentHider cover={modui.cover} childContainerClassName={css.childContainer}>
			<PostAlerts className={css.alerts} modui={modui} />
			{text}
			{post.embed ? (
				<div style={embedStyle}>
					<Embed
						embed={post.embed}
						moderation={moderation}
						onOpen={onOpenEmbed}
						post={post}
						viewContext={PostEmbedViewContext.Feed}
					/>
				</div>
			) : null}
		</ContentHider>
	);
}

export { PostContent };
