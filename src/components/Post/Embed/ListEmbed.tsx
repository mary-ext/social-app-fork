import type { AppBskyGraphDefs } from '@atcute/bluesky';
import { moderateList, resolveContent } from '@atcute/bluesky-moderation';

import { useModerationOpts } from '#/state/moderation/moderation-opts';

import * as ListCard from '#/components/ListCard';
import { ContentHider } from '#/components/moderation/ContentHider';
import { useNavigationDisabled } from '#/components/NavigationDisabled';

import * as css from './ListEmbed.css';
import type { CommonProps } from './types';

export function ListEmbed({
	embed,
}: CommonProps & {
	embed: AppBskyGraphDefs.ListView;
}) {
	const view = embed;
	const navigationDisabled = useNavigationDisabled();
	const moderationOpts = useModerationOpts();
	const moderation = moderationOpts ? moderateList(view, moderationOpts) : undefined;
	return (
		<ListCard.Link className={css.card({ interactive: !navigationDisabled })} view={view}>
			<ListCard.Outer>
				<ListCard.Header>
					<ListCard.Avatar src={view.avatar} size={40} />
					<ListCard.TitleAndByline
						creator={view.creator}
						cover={moderation && resolveContent(moderation, 'view').cover}
						purpose={view.purpose}
						title={view.name}
					/>
				</ListCard.Header>
				<ListCard.Description description={view.description} />
			</ListCard.Outer>
		</ListCard.Link>
	);
}

export function ModeratedListEmbed({
	embed,
}: CommonProps & {
	embed: AppBskyGraphDefs.ListView;
}) {
	const moderationOpts = useModerationOpts();
	const moderation = moderationOpts ? moderateList(embed, moderationOpts) : undefined;
	return (
		<ContentHider
			cover={moderation && resolveContent(moderation, 'list').cover}
			childContainerClassName={css.revealedPad}
		>
			<ListEmbed embed={embed} />
		</ContentHider>
	);
}
