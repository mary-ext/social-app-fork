import type { AppBskyNotificationListNotifications } from '@atcute/bluesky';
import { moderateNotification, type ModerationContext, shouldFilter } from '@atcute/bluesky-moderation';
import type { ResourceUri } from '@atcute/lexicons';

import { labelIsHideableOffense } from '#/lib/moderation/causes';

/**
 * decides whether a notification counts as unread, following the same rules as the notification list.
 *
 * @param notification notification to check
 * @param options `moderationOpts` is the active moderation context; when unset, only rules that don't need
 *   preferences apply. `hiddenReplyUris` holds replies the viewer has hidden with a threadgate
 * @returns whether the notification is hidden
 */
export function shouldFilterNotification(
	notification: AppBskyNotificationListNotifications.Notification,
	{
		moderationOpts,
		hiddenReplyUris,
	}: { moderationOpts: ModerationContext | undefined; hiddenReplyUris: ReadonlySet<ResourceUri> },
): boolean {
	const decision = moderationOpts && moderateNotification(notification, moderationOpts);
	const isFiltered = decision !== undefined && shouldFilter(decision, 'content');

	switch (notification.reason) {
		case 'reply':
		case 'quote':
		case 'mention': {
			// these are moderated even when the viewer follows the author
			return isFiltered || (notification.reason === 'reply' && hiddenReplyUris.has(notification.uri));
		}
	}

	if (notification.author.labels?.some((label) => labelIsHideableOffense(label))) {
		return true;
	}
	if (notification.author.viewer?.following) {
		// muted words still apply to the posts of subscribed accounts
		return !!decision?.some((cause) => cause.type === 'muted-keyword');
	}
	return isFiltered;
}
