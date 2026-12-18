import { SimpleEventEmitter } from '@mary-ext/simple-event-emitter';

import { Elt } from 'wordgard/doc';
import { Decoration, Widget, Wordgard } from 'wordgard/editor';
import type { GardState } from 'wordgard/state';

import { getDraggedPostId, getPostDropMarker } from '../dnd/drop-indicators';
import { getPosts, Post } from '../model/schema';
import { getActivePostId } from '../model/selection';
import {
	POST_ACTIVE_ATTR,
	POST_DRAGGING_ATTR,
	POST_DROP_AFTER_ATTR,
	POST_DROP_BEFORE_ATTR,
	POST_ELEMENT,
	POST_HOVERED_ATTR,
	POST_ID_ATTR,
	POST_INSTANT_ATTR,
	POST_OVERLAY_ATTR,
} from '../shared/elements';
import { createStore, type Store } from '../shared/store';
import * as css from './post-overlays.css';

type SpacerKind = 'header' | 'footer';

/** portal hosts positioned over a post, outside the editable content. */
export type PostOverlay = {
	postId: string;
	/** covers the whole post; hosts the rail. */
	root: HTMLElement;
	header: HTMLElement;
	footer: HTMLElement;
};

export type PostOverlays = {
	/** hosts in creation order, stable across post moves; removed when their post leaves the editor. */
	overlays: Store<readonly PostOverlay[]>;
	/** editor extension hosting the spacers and mirroring post state onto overlays. */
	extension: GardState.Extension;
	/**
	 * subscribes to post overlay layout changes.
	 *
	 * @param listener called after spacer heights are updated, before paint
	 * @returns unsubscribe function
	 */
	onLayout: (listener: () => void) => () => void;
	/**
	 * attaches the overlays to the composer.
	 *
	 * @param container the editor's container; must be the overlays' CSS containing block
	 * @returns cleanup that detaches the overlays and hover listeners
	 */
	mount: (container: HTMLElement) => () => void;
};

const CAN_MOVE_BEFORE: boolean = 'moveBefore' in Element.prototype;

const getAnchorName = (kind: SpacerKind, postId: string): string => {
	return `--${CSS.escape(`post-${kind}-${postId}`)}`;
};

// `style.setProperty` takes the raw custom property name, while `var()` parses CSS escapes.
const getHeightProp = (kind: SpacerKind, postId: string): string => {
	return `--post-${kind}-${postId}-h`;
};

const defineSpacer = (kind: SpacerKind) => {
	return Widget.define<string>({
		render(postId) {
			const element = document.createElement('div');
			element.className = css.spacer;
			element.style.setProperty('anchor-name', getAnchorName(kind, postId));
			element.style.height = `var(--${CSS.escape(`post-${kind}-${postId}-h`)}, 0px)`;
			return element;
		},
	});
};

const headerSpacer = defineSpacer('header');
const footerSpacer = defineSpacer('footer');

// keep spacers in the post's own shape rather than end widgets so Wordgard preserves them across splits.
const postSpacers: GardState.Extension = Decoration.Tag.shape(Post, (tag) => {
	const { id } = tag.param;
	return Elt.mk(POST_ELEMENT, { [POST_ID_ATTR]: id }, [headerSpacer.of(id), 0, footerSpacer.of(id)]);
});

/**
 * creates portal hosts for each post's rail, header, and footer outside the editor.
 *
 * @returns the hosts, editor extension, and mount handler
 */
export const createPostOverlays = (): PostOverlays => {
	// Android's IME reads widget text as editor content. empty spacers reserve room for the overlays
	// without exposing their text to the IME.
	const layer = document.createElement('div');
	layer.className = css.layer;

	const entries = new Map<string, PostOverlay>();
	const overlays = createStore<readonly PostOverlay[]>([]);
	let editorDom: HTMLElement | null = null;
	let hovered: string | null = null;
	let mounted = false;

	const hosts = new WeakMap<Element, { postId: string; kind: SpacerKind }>();
	const layout = new SimpleEventEmitter<[]>();
	// resize spacers before paint to keep text and overlays aligned.
	const resizes = new ResizeObserver((records) => {
		for (const record of records) {
			const found = hosts.get(record.target);
			const size = record.borderBoxSize[0];
			if (!found || !size) {
				continue;
			}

			editorDom?.style.setProperty(getHeightProp(found.kind, found.postId), `${size.blockSize}px`);
		}

		layout.emit();
	});

	const applyState = (state: GardState) => {
		const activeId = getActivePostId(state);
		const draggedId = getDraggedPostId(state);
		const marker = getPostDropMarker(state);
		for (const { postId, root } of entries.values()) {
			const edge = marker?.postId === postId ? marker.edge : null;
			root.toggleAttribute(POST_ACTIVE_ATTR, postId === activeId);
			root.toggleAttribute(POST_DRAGGING_ATTR, postId === draggedId);
			root.toggleAttribute(POST_DROP_AFTER_ATTR, edge === 'after');
			root.toggleAttribute(POST_DROP_BEFORE_ATTR, edge === 'before');
		}
	};

	// DOM order follows the thread for screen readers and keyboard navigation.
	const applyOrder = (state: GardState) => {
		let previous: Element | null = null;
		for (const { id } of getPosts(state.doc)) {
			const root = entries.get(id)?.root;
			if (!root) {
				continue;
			}

			const next: Element | null = previous ? previous.nextElementSibling : layer.firstElementChild;
			if (root !== next) {
				// `moveBefore` keeps focus inside the moved overlay.
				if (CAN_MOVE_BEFORE) {
					layer.moveBefore(root, next);
				} else {
					layer.insertBefore(root, next);
				}
			}
			previous = root;
		}
	};

	const setHovered = (postId: string | null) => {
		if (postId === hovered) {
			return;
		}

		layer.removeAttribute(POST_INSTANT_ATTR);
		if (hovered !== null) {
			entries.get(hovered)?.root.removeAttribute(POST_HOVERED_ATTR);
		}
		hovered = postId;
		if (postId !== null) {
			entries.get(postId)?.root.setAttribute(POST_HOVERED_ATTR, '');
		}
	};

	// the post and overlay have separate DOM subtrees; mirror hover onto the overlay.
	const onPointerOver = (event: PointerEvent) => {
		const owner = event.target instanceof Element ? event.target.closest(`[${POST_ID_ATTR}]`) : null;
		setHovered(owner?.getAttribute(POST_ID_ATTR) ?? null);
	};
	const onPointerLeave = () => {
		setHovered(null);
	};

	const createOverlay = (postId: string): PostOverlay => {
		const root = document.createElement('div');
		root.className = css.post;
		root.setAttribute(POST_OVERLAY_ATTR, '');
		root.setAttribute(POST_ID_ATTR, postId);

		const header = document.createElement('div');
		header.className = css.header;

		const footer = document.createElement('div');
		footer.className = css.footer;

		root.append(header, footer);

		{
			const headerAnchor = getAnchorName('header', postId);
			const footerAnchor = getAnchorName('footer', postId);
			root.style.top = `anchor(${headerAnchor} top)`;
			root.style.right = `anchor(${headerAnchor} right)`;
			root.style.bottom = `anchor(${footerAnchor} bottom)`;
			root.style.left = `anchor(${headerAnchor} left)`;
		}

		const overlay: PostOverlay = { postId, root, header, footer };

		hosts.set(header, { postId, kind: 'header' });
		hosts.set(footer, { postId, kind: 'footer' });
		if (mounted) {
			resizes.observe(header);
			resizes.observe(footer);
		}

		layer.append(root);
		entries.set(postId, overlay);
		return overlay;
	};

	const removeOverlay = (overlay: PostOverlay) => {
		resizes.unobserve(overlay.header);
		resizes.unobserve(overlay.footer);
		overlay.root.remove();
		editorDom?.style.removeProperty(getHeightProp('header', overlay.postId));
		editorDom?.style.removeProperty(getHeightProp('footer', overlay.postId));
		entries.delete(overlay.postId);

		// an undo can bring the post back; let it pick up hover again.
		if (hovered === overlay.postId) {
			hovered = null;
		}
	};

	const syncEntries = (state: GardState) => {
		const live = new Set<string>();
		let changed = false;

		for (const { id } of getPosts(state.doc)) {
			live.add(id);
			if (!entries.has(id)) {
				createOverlay(id);
				changed = true;
			}
		}

		for (const overlay of entries.values()) {
			if (!live.has(overlay.postId)) {
				removeOverlay(overlay);
				changed = true;
			}
		}

		if (changed) {
			overlays.set([...entries.values()]);
		}
	};

	const plugin = Wordgard.Plugin.define((wg) => {
		editorDom = wg.dom;
		syncEntries(wg.state);
		applyOrder(wg.state);
		applyState(wg.state);

		return {
			update(update: Wordgard.Update) {
				layer.toggleAttribute(POST_INSTANT_ATTR, update.docChanged);
				if (update.docChanged) {
					syncEntries(update.state);
					applyOrder(update.state);
				}
				applyState(update.state);
			},
		};
	});

	return {
		overlays,
		extension: [postSpacers, plugin.extension],
		onLayout(listener) {
			return layout.subscribe(listener);
		},
		mount(container) {
			mounted = true;
			for (const overlay of entries.values()) {
				resizes.observe(overlay.header);
				resizes.observe(overlay.footer);
			}

			container.append(layer);
			container.addEventListener('pointerover', onPointerOver);
			container.addEventListener('pointerleave', onPointerLeave);

			return () => {
				mounted = false;
				resizes.disconnect();
				container.removeEventListener('pointerover', onPointerOver);
				container.removeEventListener('pointerleave', onPointerLeave);
				setHovered(null);
				layer.remove();
			};
		},
	};
};
