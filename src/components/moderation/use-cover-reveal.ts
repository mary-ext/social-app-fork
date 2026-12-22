import { useState } from 'react';

import { type Cover, getCoverKey } from '@atcute/bluesky-moderation';

/**
 * tracks whether the viewer has revealed covered content. revealing applies only to the cover shown at the
 * time, so content is covered again once different causes apply. callers enforce `cover.noOverride`.
 *
 * @param cover the cover over the content, if any
 * @returns whether the cover is revealed, and a setter for it
 */
export const useCoverReveal = (
	cover: Cover | null | undefined,
): [isRevealed: boolean, setIsRevealed: (revealed: boolean) => void] => {
	const [revealedKey, setRevealedKey] = useState<string>();
	const key = cover ? getCoverKey(cover) : undefined;

	return [key !== undefined && key === revealedKey, (revealed) => setRevealedKey(revealed ? key : undefined)];
};
