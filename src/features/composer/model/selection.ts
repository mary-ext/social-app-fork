import type { Command } from 'wordgard/command';
import type { Pos } from 'wordgard/doc';
import { GardSelection, GardState, Transaction } from 'wordgard/state';

import { endOfLastLine, findPost, getPostParam, getPosts, startOfFirstLine, type ThreadPost } from './schema';

// #region caret

/** a cursor selection resolved to its line and post. */
export type CaretContext = {
	block: Pos.Plot;
	/** the caret's document position. */
	head: number;
	post: Pos.Plot;
};

/**
 * resolves a cursor selection to its line and post.
 *
 * @param state the editor state
 * @returns the caret's line and post, or null for a range selection or a caret outside a post's text
 */
export const getCaretContext = (state: GardState): CaretContext | null => {
	const { sel } = state;
	if (!sel.selection.isCursor) {
		return null;
	}

	const block = sel.head.textblockParent;
	if (!block) {
		return null;
	}

	const post = findPost(sel.head);
	if (!post) {
		return null;
	}

	return { block, head: sel.head.pos, post };
};

/**
 * finds the post containing the whole selection.
 *
 * @param state the editor state
 * @returns the post, or null when the selection spans posts or lies outside any post
 */
export const findSelectedPost = (state: GardState): Pos.Plot | null => {
	const { sel } = state;
	const post = findPost(sel.from);
	return post && findPost(sel.to)?.before === post.before ? post : null;
};

/** selects the current post's text; returns false when already selected so select-all can select the thread. */
export const selectPost: Command = (wg) => {
	const { sel } = wg.state;
	const post = findSelectedPost(wg.state);
	if (!post) {
		return false;
	}

	const from = startOfFirstLine(post.before);
	const to = endOfLastLine(post.after);
	if (sel.selection.from === from && sel.selection.to === to) {
		// keep a single-post thread selected inside text rather than selecting outside the post.
		return getPosts(wg.state.doc).length < 2;
	}

	return { selection: GardSelection.range(from, to) };
};

/** snaps carets outside a text line into an adjacent line. */
export const caretInLines: GardState.Extension = Transaction.extender.of((tr) => {
	const { selection } = tr;
	if (!selection?.isCursor) {
		return null;
	}

	// DOM selection reads beside overlay spacers bypass Wordgard's click normalization.
	const resolved = tr.newDoc.resolve(selection.head);
	if (resolved.textblockParent) {
		return null;
	}

	// search inward at post boundaries to avoid moving the caret to another post.
	const bias = resolved.index === 0 ? 1 : -1;
	// sequential avoids remapping a head already in tr.newDoc coordinates.
	return { selection: (cx) => GardSelection.near(cx, selection.head, bias, bias), sequential: true };
});

// #endregion

// #region active post

/**
 * finds the post containing the selection head.
 *
 * @param state the editor state
 * @returns the post, or null when the selection head is outside any post
 */
export const findActivePost = (state: GardState): Pos.Plot | null => {
	return findPost(state.sel.head);
};

/** id of the post containing the selection head, or null outside a post. */
export const activePostId = GardState.Field.Derived.define((state): string | null => {
	// a cached `state.sel` skips dependency tracking; read doc and selection directly.
	const found = findPost(state.doc.resolve(state.selection.head));
	return found && getPostParam(found.node).id;
});

/**
 * finds the id of the post containing the selection head.
 *
 * @param state the editor state, configured with {@link activePostId}
 * @returns the post id, or null when the selection head is outside any post
 */
export const getActivePostId = (state: GardState): string | null => {
	return state.field(activePostId);
};

/**
 * returns a caret selection for an inactive post.
 *
 * @param state the editor state
 * @param post a post from state.doc
 * @returns a caret at the post's text end, or undefined if already active
 */
export const getActivationSelection = (
	state: GardState,
	post: ThreadPost,
): { anchor: number } | undefined => {
	if (findActivePost(state)?.before === post.pos) {
		return undefined;
	}

	return { anchor: endOfLastLine(post.pos + post.node.length) };
};

// #endregion
