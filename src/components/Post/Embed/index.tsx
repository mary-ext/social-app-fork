import { lazy, type ReactNode, Suspense } from 'react';

import { type AppBskyEmbedExternal, type AppBskyEmbedRecord, unwrapEmbed } from '@atcute/bluesky';
import {
	type Cover,
	mergeCovers,
	moderateExternalView,
	moderatePost,
	resolveContent,
} from '@atcute/bluesky-moderation';

import { useQueryClient } from '@tanstack/react-query';
import { clsx } from 'clsx';

import { readPostNumbering } from '#/lib/api/post-numbering';
import { getPostRecord } from '#/lib/api/record-casts';
import { resolveUrlToLink } from '#/lib/links/app-url';
import { postUriToTarget } from '#/lib/routes/targets';

import { embedViewRecordToPostView } from '#/state/cache/finder-utils';
import { useModerationOpts } from '#/state/moderation/moderation-opts';
import { unstableCacheProfileView } from '#/state/queries/profile/unstable-cache';
import { useSession } from '#/state/session';

import { parseTangledStringUrl } from '#/features/tangled-strings/detect';
import { TangledStringPlaceholder } from '#/features/tangled-strings/Placeholder';

import { BlockLink } from '#/components/BlockLink';
import { ExternalEmbed } from '#/components/ExternalEmbed';
import { ImageEmbed } from '#/components/ImageEmbed';
import { GalleryBleed } from '#/components/images/Gallery';
import { ContentHider } from '#/components/moderation/ContentHider';
import { PostAlerts } from '#/components/moderation/PostAlerts';
import { PostMeta } from '#/components/PostMeta';
import { PostNumber, PostNumberBlock } from '#/components/PostNumber';
import { RichText } from '#/components/RichText';

import { m } from '#/paraglide/messages';

import { BlockedEmbed } from './BlockedEmbed';
import { ChatInviteEmbed } from './ChatInviteEmbed';
import * as css from './index.css';
import { PostPlaceholder as PostPlaceholderText } from './PostPlaceholder';
import { isStandardSiteEmbed } from './StandardSiteEmbed/utils';
import { type CommonProps, type EmbedProps, PostEmbedViewContext } from './types';
import { VideoEmbed } from './VideoEmbed';

export { PostEmbedViewContext } from './types';

const StandardSiteEmbed = lazy(() =>
	import('./StandardSiteEmbed').then((mod) => ({ default: mod.StandardSiteEmbed })),
);

const TangledStringEmbed = lazy(() =>
	import('#/features/tangled-strings/TangledStringEmbed').then((mod) => ({
		default: mod.TangledStringEmbed,
	})),
);

const ModeratedFeedEmbed = lazy(() =>
	import('./FeedEmbed').then((mod) => ({ default: mod.ModeratedFeedEmbed })),
);
const ModeratedListEmbed = lazy(() =>
	import('./ListEmbed').then((mod) => ({ default: mod.ModeratedListEmbed })),
);
const StarterPackCard = lazy(() =>
	import('#/features/starter-packs/StarterPackCard').then((mod) => ({ default: mod.Embed })),
);

export function Embed({ embed: rawEmbed, ...rest }: EmbedProps) {
	const { media, record } = unwrapEmbed(rawEmbed);

	if (media && record) {
		return (
			<div
				className={clsx(
					css.postWithMedia,
					rest.viewContext === PostEmbedViewContext.ChatMessage && css.postWithMediaGap,
				)}
			>
				<MediaEmbed media={media} {...rest} />
				<RecordEmbed record={record} {...rest} />
			</div>
		);
	}
	if (record) {
		return <RecordEmbed record={record} {...rest} />;
	}
	if (media) {
		return <MediaEmbed media={media} {...rest} />;
	}
	return null;
}

function MediaEmbed({
	media,
	...rest
}: CommonProps & {
	media: NonNullable<ReturnType<typeof unwrapEmbed>['media']>;
}) {
	const cover = rest.moderation && resolveContent(rest.moderation, 'view').media;

	switch (media.$type) {
		case 'app.bsky.embed.images#view':
		case 'app.bsky.embed.gallery#view': {
			return (
				<ContentHider cover={cover} activeClassName={css.activeMargin}>
					<ImageEmbed embed={media} {...rest} />
				</ContentHider>
			);
		}
		case 'app.bsky.embed.external#view': {
			if (isStandardSiteEmbed(media.external)) {
				return (
					<StandardSiteCardEmbed
						external={media.external}
						cover={cover}
						post={rest.post}
						onOpen={rest.onOpen}
					/>
				);
			}

			const target = parseTangledStringUrl(media.external.uri);
			if (target) {
				return (
					<ContentHider cover={cover} activeClassName={css.activeMargin}>
						<Suspense fallback={<TangledStringPlaceholder className={css.externalCardGap} />}>
							<TangledStringEmbed target={target} onOpen={rest.onOpen} className={css.externalCardGap} />
						</Suspense>
					</ContentHider>
				);
			}
			const externalLink = resolveUrlToLink(media.external.uri);
			const chatInviteCode = externalLink?.kind === 'chatInvite' ? externalLink.code : undefined;
			if (chatInviteCode) {
				return (
					<ContentHider cover={cover} activeClassName={css.activeMargin}>
						<ChatInviteEmbed code={chatInviteCode} link={media.external} onOpen={rest.onOpen} />
					</ContentHider>
				);
			}
			return (
				<ContentHider cover={cover} activeClassName={css.activeMargin}>
					<ExternalEmbed link={media.external} onOpen={rest.onOpen} className={css.externalCardGap} />
				</ContentHider>
			);
		}
		case 'app.bsky.embed.video#view': {
			return (
				<ContentHider cover={cover} activeClassName={css.activeMargin}>
					<VideoEmbed embed={media} authorDid={rest.post?.author.did} />
				</ContentHider>
			);
		}
		default: {
			return null;
		}
	}
}

function LazyRecordCard({ children }: { children: ReactNode }) {
	return (
		<div className={css.recordCardGap}>
			<Suspense fallback={null}>{children}</Suspense>
		</div>
	);
}

function RecordEmbed({
	record,
	...rest
}: CommonProps & {
	record: NonNullable<ReturnType<typeof unwrapEmbed>['record']>;
}) {
	switch (record.$type) {
		case 'app.bsky.feed.defs#generatorView': {
			return (
				<LazyRecordCard>
					<ModeratedFeedEmbed embed={record} {...rest} />
				</LazyRecordCard>
			);
		}
		case 'app.bsky.graph.defs#listView': {
			return (
				<LazyRecordCard>
					<ModeratedListEmbed embed={record} />
				</LazyRecordCard>
			);
		}
		case 'app.bsky.graph.defs#starterPackViewBasic': {
			return (
				<LazyRecordCard>
					<StarterPackCard starterPack={record} />
				</LazyRecordCard>
			);
		}
		case 'app.bsky.labeler.defs#labelerView': {
			// not implemented
			return null;
		}
		case 'app.bsky.embed.record#viewRecord': {
			if (rest.isWithinQuote && !rest.allowNestedQuotes) {
				return null;
			}

			return (
				<QuoteEmbed
					{...rest}
					className={rest.viewContext !== PostEmbedViewContext.ChatMessage ? css.quoteOuterGap : undefined}
					embed={record}
					viewContext={rest.viewContext}
					isWithinQuote={rest.isWithinQuote}
					allowNestedQuotes={rest.allowNestedQuotes}
				/>
			);
		}
		case 'app.bsky.embed.record#viewNotFound': {
			return <PostPlaceholderText>{m['components.post.state.deleted']()}</PostPlaceholderText>;
		}
		case 'app.bsky.embed.record#viewBlocked': {
			return <BlockedEmbed embed={record} postAuthorDid={rest.post?.author.did} />;
		}
		case 'app.bsky.embed.record#viewDetached': {
			return <PostDetachedEmbed embed={record} />;
		}
		default: {
			return null;
		}
	}
}

function StandardSiteCardEmbed({
	cover: postCover,
	external,
	post,
	onOpen,
}: {
	cover: Cover | null | undefined;
	external: AppBskyEmbedExternal.ViewExternal;
	post: CommonProps['post'];
	onOpen: CommonProps['onOpen'];
}) {
	const moderationOpts = useModerationOpts();

	let cover = postCover;
	if (moderationOpts) {
		// post moderation excludes the external view's labels and owner
		const modui = resolveContent(moderateExternalView(external, moderationOpts, { post }), 'view');
		cover = mergeCovers(postCover, modui.cover, modui.media);
	}

	return (
		<ContentHider cover={cover} activeClassName={css.activeMargin}>
			<Suspense fallback={<ExternalEmbed link={external} onOpen={onOpen} className={css.externalCardGap} />}>
				<StandardSiteEmbed view={external} onOpen={onOpen} className={css.standardSiteGap} />
			</Suspense>
		</ContentHider>
	);
}

export function PostDetachedEmbed({ embed }: { embed: AppBskyEmbedRecord.ViewDetached }) {
	const { currentAccount } = useSession();
	const isViewerOwner = currentAccount?.did ? embed.uri.includes(currentAccount.did) : false;

	return (
		<PostPlaceholderText>
			{isViewerOwner
				? m['components.post.state.removedByYou']()
				: m['components.post.state.removedByAuthor']()}
		</PostPlaceholderText>
	);
}

/*
 * Nests parent `Embed` component and therefore must live in this file to avoid
 * circular imports.
 */
export function QuoteEmbed({
	embed,
	onOpen,
	linkDisabled,
	isWithinQuote: parentIsWithinQuote,
	allowNestedQuotes: parentAllowNestedQuotes,
	viewContext,
	className,
}: Omit<CommonProps, 'viewContext'> & {
	embed: AppBskyEmbedRecord.ViewRecord;
	viewContext?: PostEmbedViewContext;
	linkDisabled?: boolean;
	className?: string;
}) {
	const moderationOpts = useModerationOpts();
	const quote = embedViewRecordToPostView(embed);
	const moderation = moderationOpts ? moderatePost(embed, moderationOpts) : undefined;

	const queryClient = useQueryClient();
	const itemTarget = postUriToTarget(quote.uri);
	const itemTitle = `Post by ${quote.author.handle}`;

	const { text, facets } = getPostRecord(quote);
	const richText = text.trim() ? { text, facets } : undefined;
	const postNumbering = readPostNumbering(embed);

	let quoteText: ReactNode;
	if (richText) {
		quoteText = (
			<RichText
				disableLinks
				numberOfLines={20}
				size="md"
				suffix={postNumbering && <PostNumber value={postNumbering} />}
				value={richText}
			/>
		);
	} else if (postNumbering) {
		quoteText = <PostNumberBlock value={postNumbering} />;
	}

	const onBeforePress = () => {
		unstableCacheProfileView(queryClient, quote.author);
		onOpen?.();
	};

	const contents = (
		<>
			<PostMeta
				author={quote.author}
				className={css.quoteMetaPad}
				moderation={moderation}
				showAvatar
				postTarget={itemTarget}
				timestamp={quote.indexedAt}
				linkDisabled
			/>
			{moderation ? (
				<PostAlerts className={css.postAlerts} modui={resolveContent(moderation, 'view')} />
			) : null}
			{quoteText}
			{quote.embed && (
				<Embed
					embed={quote.embed}
					moderation={moderation}
					post={quote}
					viewContext={viewContext}
					isWithinQuote={parentIsWithinQuote ?? true}
					// already within quote? override nested
					allowNestedQuotes={parentIsWithinQuote ? false : parentAllowNestedQuotes}
				/>
			)}
		</>
	);

	return (
		<GalleryBleed>
			<div className={clsx(css.quoteOuter, className)}>
				<ContentHider
					cover={moderation && resolveContent(moderation, 'list').cover}
					className={clsx(css.quoteCard, !linkDisabled && css.quoteCardHover)}
					activeClassName={css.quoteActive}
					childContainerClassName={css.quoteRevealed}
				>
					{({ active }) =>
						linkDisabled ? (
							<div className={clsx(css.quoteBody, css.quoteBodyDisabled, !active && css.quotePad)}>
								{contents}
							</div>
						) : (
							<BlockLink to={itemTarget} label={itemTitle} onBeforePress={onBeforePress}>
								<div className={clsx(css.quoteBody, !active && css.quotePad)}>{contents}</div>
							</BlockLink>
						)
					}
				</ContentHider>
			</div>
		</GalleryBleed>
	);
}
