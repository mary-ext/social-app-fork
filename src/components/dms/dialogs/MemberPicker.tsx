import { type ReactNode, useState } from 'react';

import type { AnyProfileView } from '@atcute/bluesky';
import type { ModerationContext } from '@atcute/bluesky-moderation';
import type { Did } from '@atcute/lexicons';

import { mapDefined } from '@mary-ext/array-fns';

import { useModerationOpts } from '#/state/moderation/moderation-opts';
import { useProfileFollowsQuery } from '#/state/queries/profile/follows';
import { useActorAutocompleteQuery } from '#/state/queries/search/actor-autocomplete';
import { useSession } from '#/state/session';

import * as Dialog from '#/components/Dialog';
import * as css from '#/components/dms/dialogs/MemberPicker.css';
import { canBeAddedToGroup, canBeMessaged } from '#/components/dms/util';
import * as SearchField from '#/components/forms/SearchField';
import * as Autocomplete from '#/components/primitives/autocomplete';
import * as Combobox from '#/components/primitives/combobox';
import { Text } from '#/components/Text';
import { Button, ButtonIcon } from '#/components/web/Button';
import * as ProfileCard from '#/components/web/ProfileCard';

import CheckIcon from '#/icons/central/Checkmark2_round_outlined_radius1_stroke2.svg';
import XIcon from '#/icons/central/CrossLarge_round_outlined_radius1_stroke2.svg';
import { m } from '#/paraglide/messages';

export type EmptyRow = { kind: 'empty'; key: string; message: string };
export type LabelRow = { kind: 'label'; key: string; message: string };
export type PlaceholderRow = { kind: 'placeholder'; key: string };
export type ProfileRow = { kind: 'profile'; key: string; profile: AnyProfileView };

type MemberListRow = EmptyRow | LabelRow | PlaceholderRow | ProfileRow;

const isProfileRow = (row: MemberListRow): row is ProfileRow => row.kind === 'profile';

const byGroupDeclaration = (a: AnyProfileView, b: AnyProfileView): number =>
	Number(canBeAddedToGroup(b)) - Number(canBeAddedToGroup(a));

const cannotAddMessage = (profile: AnyProfileView): string => {
	if (profile.viewer?.blocking || profile.viewer?.blockingByList) {
		return m['components.dms.recipient.error.youBlockedCannotAdd']();
	}
	if (profile.viewer?.blockedBy) {
		return m['components.dms.recipient.error.blockedYouCannotAdd']();
	}
	return m['components.dms.recipient.error.cannotAdd']({ handle: `@${profile.handle}` });
};

/** sorts profiles that accept messages first, preserving their order. */
export const byMessageDeclaration = (a: AnyProfileView, b: AnyProfileView): number =>
	Number(canBeMessaged(b)) - Number(canBeMessaged(a));

export const searchRows = (
	results: AnyProfileView[] | undefined,
	currentAccountDid: string | undefined,
	isFetching: boolean,
	comparator: (a: AnyProfileView, b: AnyProfileView) => number,
	excludeDids?: ReadonlySet<string>,
): (EmptyRow | ProfileRow)[] => {
	const profiles = (results ?? [])
		.filter((profile) => profile.did !== currentAccountDid && !excludeDids?.has(profile.did))
		// oxlint-disable-next-line unicorn/no-array-sort -- sorting the array `filter` just returned
		.sort(comparator)
		.map((profile): ProfileRow => ({ kind: 'profile', key: profile.did, profile }));
	if (!isFetching && profiles.length === 0) {
		return [{ kind: 'empty', key: 'empty', message: m['common.search.empty']() }];
	}
	return profiles;
};

export function SelectMembersStep({
	excludeDids,
	memberLimit,
	members,
	navButton,
	onMembersChange,
	onRemoveMember,
	primaryButton,
	title,
}: {
	excludeDids?: ReadonlySet<string>;
	memberLimit: number | undefined;
	members: AnyProfileView[];
	/** header navigation button; defaults to close. */
	navButton?: ReactNode;
	onMembersChange: (next: AnyProfileView[]) => void;
	onRemoveMember: (did: string) => void;
	primaryButton: ReactNode;
	title: string;
}) {
	const moderationOpts = useModerationOpts();
	const currentAccountDid = useSession().currentAccount?.did;
	const [searchText, setSearchText] = useState('');

	const { data: results, isError, isFetching } = useActorAutocompleteQuery(searchText, true, 12);
	const { data: follows } = useProfileFollowsQuery(currentAccountDid);

	let rows: MemberListRow[];
	if (isError) {
		rows = [{ kind: 'empty', key: 'error', message: m['components.dialogs.error.network']() }];
	} else if (searchText.length) {
		rows = searchRows(results, currentAccountDid, isFetching, byGroupDeclaration, excludeDids);
	} else {
		const suggested: LabelRow = {
			kind: 'label',
			key: 'suggested',
			message: m['components.dms.search.suggested'](),
		};
		if (!follows) {
			rows = [suggested, { kind: 'placeholder', key: 'placeholder' }];
		} else {
			const profiles = mapDefined(
				follows.pages.flatMap((page) => page.follows),
				(profile): ProfileRow | undefined => {
					if (canBeAddedToGroup(profile) && !excludeDids?.has(profile.did)) {
						return { kind: 'profile', key: profile.did, profile };
					}
				},
			);
			rows = profiles.length > 0 ? [suggested, ...profiles] : [];
		}
	}
	const items = rows.filter(isProfileRow).map((row) => row.profile);

	const memberDids = new Set(members.map((profile) => profile.did));
	const atLimit = memberLimit != null && members.length >= memberLimit;
	const hasChips = members.length > 0 && moderationOpts != null;

	return (
		<Combobox.Root
			inputValue={searchText}
			isItemEqualToValue={(a, b) => a.did === b.did}
			items={items}
			multiple
			onInputValueChange={setSearchText}
			onValueChange={onMembersChange}
			value={members}
		>
			<StepHeader actions={primaryButton} navButton={navButton} title={title} />

			<SearchSlot overlap={!hasChips}>
				<Combobox.Input
					render={
						<SearchField.Input
							aria-label={m['common.search.action.profiles']()}
							autoFocus
							maxLength={50}
							placeholder={m['components.dms.search.placeholder']()}
						/>
					}
				/>
			</SearchSlot>

			{members.length > 0 && moderationOpts && (
				<MemberChips members={members} moderationOpts={moderationOpts} onRemove={onRemoveMember} />
			)}

			<Dialog.Body className={css.list} tabIndex={-1}>
				<Combobox.List>
					{rows.map((row) => (
						<MemberRow
							atLimit={atLimit}
							key={row.key}
							memberDids={memberDids}
							moderationOpts={moderationOpts}
							row={row}
						/>
					))}
				</Combobox.List>
			</Dialog.Body>
		</Combobox.Root>
	);
}

function MemberRow({
	atLimit,
	memberDids,
	moderationOpts,
	row,
}: {
	atLimit: boolean;
	memberDids: ReadonlySet<string>;
	moderationOpts: ModerationContext | undefined;
	row: MemberListRow;
}) {
	switch (row.kind) {
		case 'empty': {
			return <Empty message={row.message} />;
		}
		case 'label': {
			return <SectionLabel message={row.message} />;
		}
		case 'placeholder': {
			return <ProfileCard.LoadingPlaceholder count={10} />;
		}
		case 'profile': {
			if (!moderationOpts) {
				return null;
			}
			const { profile } = row;
			const enabled = canBeAddedToGroup(profile);
			return (
				<Combobox.Item
					className={css.row}
					disabled={(atLimit && !memberDids.has(profile.did)) || !enabled}
					value={profile}
				>
					<ProfileRowContent
						disabledMessage={cannotAddMessage(profile)}
						enabled={enabled}
						moderationOpts={moderationOpts}
						profile={profile}
						trailing={
							enabled ? (
								<div className={css.indicator}>
									<Combobox.ItemIndicator>
										<CheckIcon className={css.checkIcon} />
									</Combobox.ItemIndicator>
								</div>
							) : undefined
						}
					/>
				</Combobox.Item>
			);
		}
	}
}

function MemberChips({
	members,
	moderationOpts,
	onRemove,
}: {
	members: AnyProfileView[];
	moderationOpts: ModerationContext;
	onRemove: (did: string) => void;
}) {
	return (
		<div className={css.chips}>
			{members.map((profile) => {
				const handle = profile.handle;

				return (
					<div className={css.chip({ labeler: !!profile.associated?.labeler })} key={profile.did}>
						<ProfileCard.Avatar disabledPreview moderationOpts={moderationOpts} profile={profile} size={24} />
						<Text className={css.chipName} numberOfLines={1} size="sm">
							{handle}
						</Text>
						<Button
							className={css.chipRemove}
							color="secondary"
							label={m['components.dms.group.action.removeMember']({ name: handle })}
							onClick={() => onRemove(profile.did)}
							shape="round"
							size="tiny"
							variant="ghost"
						>
							<ButtonIcon icon={XIcon} size="xs" />
						</Button>
					</div>
				);
			})}
		</div>
	);
}

/**
 * single-recipient picker shell. rows handle activation through `onClick`.
 *
 * @param props.children all rows, including non-navigable content
 * @param props.items rows navigable by keyboard
 * @param props.onSearchTextChange called when the search text changes
 * @param props.placeholder search placeholder
 * @param props.searchText controlled search text
 * @param props.title step heading
 * @returns the picker step
 */
export function PickStepShell({
	children,
	items,
	onSearchTextChange,
	placeholder,
	searchText,
	title,
}: {
	children: ReactNode;
	items: readonly { key: string }[];
	onSearchTextChange: (value: string) => void;
	placeholder: string;
	searchText: string;
	title: string;
}) {
	return (
		<Autocomplete.Root
			isItemEqualToValue={(a, b) => a.key === b.key}
			items={items}
			onValueChange={onSearchTextChange}
			value={searchText}
		>
			<StepHeader title={title} />

			<SearchSlot overlap>
				<Autocomplete.Input
					render={
						<SearchField.Input
							aria-label={m['common.search.action.profiles']()}
							autoFocus
							maxLength={50}
							placeholder={placeholder}
						/>
					}
				/>
			</SearchSlot>

			{/* the input handles list navigation, so keep the scroller out of the tab order. */}
			<Dialog.Body className={css.list} tabIndex={-1}>
				<Autocomplete.List>{children}</Autocomplete.List>
			</Dialog.Body>
		</Autocomplete.Root>
	);
}

/** renders a direct-chat profile row. */
export function ProfilePickerRow({
	moderationOpts,
	onSelect,
	row,
}: {
	moderationOpts: ModerationContext | undefined;
	onSelect: (did: Did) => void;
	row: ProfileRow;
}) {
	if (!moderationOpts) {
		return null;
	}

	const { profile } = row;
	const enabled = canBeMessaged(profile);

	return (
		<Autocomplete.Item
			aria-label={m['common.chat.action.start']({ handle: profile.handle })}
			className={css.row}
			disabled={!enabled}
			onClick={() => onSelect(profile.did)}
			value={row}
		>
			<ProfileRowContent
				disabledMessage={m['components.dialogs.chat.cannotMessage']()}
				enabled={enabled}
				moderationOpts={moderationOpts}
				profile={profile}
			/>
		</Autocomplete.Item>
	);
}

/**
 * dialog step header.
 *
 * @param props.actions trailing action controls
 * @param props.navButton navigation button; defaults to close
 * @param props.title heading text
 * @returns the step header
 */
export function StepHeader({
	actions,
	navButton,
	title,
}: {
	actions?: ReactNode;
	navButton?: ReactNode;
	title: string;
}) {
	return (
		<Dialog.Header.Root>
			{navButton ?? <Dialog.Header.Close />}
			<Dialog.Header.Title>{title}</Dialog.Header.Title>
			{actions && <Dialog.Header.Actions>{actions}</Dialog.Header.Actions>}
		</Dialog.Header.Root>
	);
}

/**
 * pinned search field with a clear button. requires a combobox or autocomplete root.
 *
 * @param props.children the input
 * @param props.overlap whether the field overlaps the list below
 * @returns the search row
 */
export function SearchSlot({ children, overlap }: { children: ReactNode; overlap: boolean }) {
	return (
		<Dialog.Search overlap={overlap}>
			<SearchField.Root shape="round">
				<SearchField.Icon />
				{children}
				<Combobox.Clear render={<SearchField.Clear label={m['common.search.action.clear']()} />} />
			</SearchField.Root>
		</Dialog.Search>
	);
}

export function ProfileRowContent({
	disabledMessage,
	enabled,
	moderationOpts,
	profile,
	trailing,
}: {
	disabledMessage?: string;
	enabled: boolean;
	moderationOpts: ModerationContext;
	profile: AnyProfileView;
	trailing?: ReactNode;
}) {
	return (
		<ProfileCard.Header className={!enabled ? css.disabledHeader : undefined}>
			<ProfileCard.Avatar disabledPreview moderationOpts={moderationOpts} profile={profile} />

			{enabled ? (
				<ProfileCard.NameAndHandle moderationOpts={moderationOpts} profile={profile} />
			) : (
				<div className={css.column}>
					<ProfileCard.Handle profile={profile} />

					<Text color="primary" numberOfLines={2} size="md_sub">
						{disabledMessage}
					</Text>
				</div>
			)}

			{trailing}
		</ProfileCard.Header>
	);
}

export function SectionLabel({ message }: { message: string }) {
	return (
		<div className={css.label}>
			<Text color="primary" size="md_sub" weight="semiBold">
				{message}
			</Text>
		</div>
	);
}

export function Empty({ message }: { message: string }) {
	return (
		<div className={css.empty}>
			<Text className={css.emptyMessage} color="primary" size="sm">
				{message}
			</Text>
			<Text color="subtle" size="xs">
				(╯°□°)╯︵ ┻━┻
			</Text>
		</div>
	);
}
