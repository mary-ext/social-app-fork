import type { AppBskyNotificationListNotifications } from '@atcute/bluesky';
import { moderateNotification, type ModerationContext, shouldFilter } from '@atcute/bluesky-moderation';

import { labelIsHideableOffense } from '#/lib/moderation/causes';

/**
 * @param notification notification to check
 * @param moderationOpts active moderation options
 * @returns whether the notification is hidden
 */
export function shouldFilterNotification(
	notification: AppBskyNotificationListNotifications.Notification,
	moderationOpts: ModerationContext | undefined,
): boolean {
	const containsImperative = !!notification.author.labels?.some((label) => labelIsHideableOffense(label));
	if (containsImperative) {
		return true;
	}
	if (!moderationOpts) {
		return false;
	}
	const decision = moderateNotification(notification, moderationOpts);
	if (notification.reason === 'subscribed-post' && decision.some((cause) => cause.type === 'muted-keyword')) {
		return true;
	}
	if (notification.author.viewer?.following) {
		return false;
	}
	return shouldFilter(decision, 'content');
}
