import type { ComponentType, SVGProps } from 'react';

import type { ModerationCause } from '@atcute/bluesky-moderation';

import { BSKY_LABELER_DID } from '#/lib/moderation/labelers';

import { useLabelDefinitions } from '#/state/moderation/label-defs';
import { useSession } from '#/state/session';

import CircleBanSign from '#/icons/central/CircleBanSign_round_outlined_radius1_stroke2.svg';
import CircleInfo from '#/icons/central/CircleInfo_round_outlined_radius1_stroke2.svg';
import Warning from '#/icons/central/ExclamationTriangle_round_outlined_radius1_stroke2.svg';
import EyeSlash from '#/icons/central/EyeSlash_round_outlined_radius1_stroke2.svg';
import { m } from '#/paraglide/messages';

import { getLabelStrings } from './use-label-info';

/** Provenance of a moderation cause, replacing `@atproto/api`'s `ModerationCauseSource['type']`. */
type ModerationCauseSourceType = 'labeler' | 'list' | 'user';

interface ModerationCauseDescription {
	icon: ComponentType<SVGProps<SVGSVGElement>>;
	name: string;
	description: string;
	source?: string;
	sourceDisplayName?: string;
	sourceType?: ModerationCauseSourceType;
	sourceAvi?: string;
	sourceDid?: string;
	isSubjectAccount?: boolean;
}

export function useModerationCauseDescription(
	cause: ModerationCause | undefined,
): ModerationCauseDescription {
	const { currentAccount } = useSession();
	const { labelers } = useLabelDefinitions();

	if (!cause) {
		return {
			icon: Warning,
			name: m['common.moderation.contentWarning'](),
			description: m['common.moderation.generalWarning'](),
		};
	}

	switch (cause.type) {
		case 'reply-hidden': {
			const isMe = currentAccount?.did === cause.source;
			return {
				icon: EyeSlash,
				name: isMe ? m['common.thread.replyHiddenByYou']() : m['common.thread.replyHiddenByAuthor'](),
				description: isMe ? m['common.thread.youHidReply']() : m['common.thread.authorHiddenReply'](),
			};
		}
		case 'blocking': {
			if (cause.source) {
				return {
					icon: CircleBanSign,
					name: m['lib.moderation.blockedBy']({ name: cause.source.name }),
					description: m['common.block.byYou.message'](),
				};
			}
			return {
				icon: CircleBanSign,
				name: m['common.block.byYou.title'](),
				description: m['common.block.byYou.message'](),
			};
		}
		case 'blocked-by': {
			return {
				icon: CircleBanSign,
				name: m['lib.moderation.blockingYou'](),
				description: m['common.block.blocksYou.message'](),
			};
		}
		case 'muted': {
			if (cause.source.type === 'list') {
				return {
					icon: EyeSlash,
					name: m['lib.moderation.mutedBy']({ name: cause.source.list.name }),
					description: m['lib.moderation.youMuted'](),
				};
			}
			return {
				icon: EyeSlash,
				name: m['common.mute.byYou.title'](),
				description: m['common.mute.byYou.message'](),
			};
		}
		case 'muted-keyword': {
			return {
				icon: EyeSlash,
				name: m['common.mutedWord.postHidden'](),
				description: m['common.mutedWord.hiddenTag'](),
			};
		}
		case 'hidden': {
			return {
				icon: EyeSlash,
				name: m['common.thread.postHiddenByYou'](),
				description: m['common.thread.youHidPost'](),
			};
		}
		case 'label': {
			const def = cause.labelDef;
			const strings = getLabelStrings(def);
			const isAdultContent = def.identifier === 'porn' || def.identifier === 'sexual';
			const labeler = labelers.find((l) => l.creator.did === cause.label.src);
			let source = labeler ? `@${labeler.creator.handle}` : undefined;
			let sourceDisplayName = labeler?.creator.displayName;
			if (!source) {
				if (cause.label.src === BSKY_LABELER_DID) {
					source = 'moderation.bsky.app';
					sourceDisplayName = 'Bluesky Moderation Service';
				} else {
					source = m['common.moderation.unknownLabeler']();
				}
			}

			return {
				icon:
					def.identifier === '!no-unauthenticated'
						? EyeSlash
						: def.severity === 'alert'
							? Warning
							: CircleInfo,
				name: isAdultContent ? m['common.moderation.adultContent']() : strings.name,
				description: strings.description,
				source,
				sourceDisplayName,
				sourceType: cause.source === null ? 'user' : 'labeler',
				sourceAvi: labeler?.creator.avatar,
				sourceDid: cause.label.src,
				isSubjectAccount: cause.label.uri.startsWith('did:'),
			};
		}
		default: {
			// should never happen
			return {
				icon: CircleInfo,
				name: '',
				description: ``,
			};
		}
	}
}
