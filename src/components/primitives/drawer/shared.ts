import { createRequiredContext } from '../required-context';
import type { SwipeDirection } from '../swipe';

/** the enclosing drawer's swipe direction; the hook throws outside its provider. */
export const [SwipeDirectionContext, useSwipeDirection] = createRequiredContext<SwipeDirection>(
	'DrawerSwipeDirectionContext',
	`drawer parts require <Drawer.Root>`,
);

export const CONTENT_ATTRIBUTE = 'data-drawer-content';
