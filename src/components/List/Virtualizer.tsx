import {
	memo,
	type ReactNode,
	type Ref,
	type RefObject,
	use,
	useEffect,
	useImperativeHandle,
	useLayoutEffect,
	useRef,
	useSyncExternalStore,
} from 'react';

import { SimpleEventEmitter } from '@mary-ext/simple-event-emitter';

import { useConstant } from '#/lib/hooks/use-constant';
import { clamp } from '#/lib/utils/numbers';

import * as css from '#/components/List/List.css';

import { ItemSeenContext } from './ItemSeenObserver';
import type { ListRenderItem } from './List';

type Range = {
	endIndex: number;
	startIndex: number;
};

type Viewport = {
	offset: number;
	size: number;
};

type ContainerMetrics = {
	containerTop: number;
	viewport: Viewport;
	viewportTop: number;
};

type VirtualizerOptions<ItemT> = {
	data: readonly ItemT[];
	enabled: boolean;
	estimateHeight: number;
	keyExtractor: (item: ItemT, index: number) => string;
	overscanCount: number;
	scrollRoot: RefObject<HTMLElement | null> | undefined;
};

type VirtualizerProps<ItemT> = VirtualizerOptions<ItemT> & {
	ref?: Ref<VirtualizerMethods>;
	renderItem: ListRenderItem<ItemT>;
};

export type VirtualizerMethods = {
	scrollToIndex: (options: { index: number; offset?: number }) => boolean;
	syncViewportAfterScroll: () => void;
};

type VirtualizerSnapshot<ItemT> = {
	data: readonly ItemT[];
	enabled: boolean;
	keys: readonly string[];
	range: Range;
};

const EMPTY_RANGE: Range = { endIndex: -1, startIndex: 0 };

// native CSS scroll anchoring handles dynamic row sizing and scrolled prepends in-layout; feature-detected
// so browsers without `overflow-anchor` (e.g. Safari 26) fall back to JS scroll compensation.
const SUPPORTS_OVERFLOW_ANCHOR =
	typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('overflow-anchor', 'auto');

const findIndexAtOffset = (offsets: readonly number[], count: number, offset: number): number => {
	if (count === 0) {
		return -1;
	}

	let low = 0;
	let high = count - 1;
	let result = 0;

	while (low <= high) {
		const middle = (low + high) >> 1;
		if (offsets[middle]! <= offset) {
			result = middle;
			low = middle + 1;
		} else {
			high = middle - 1;
		}
	}

	return result;
};

const haveSameOptions = <ItemT,>(
	left: VirtualizerOptions<ItemT>,
	right: VirtualizerOptions<ItemT>,
): boolean => {
	return (
		left.data === right.data &&
		left.enabled === right.enabled &&
		left.estimateHeight === right.estimateHeight &&
		left.keyExtractor === right.keyExtractor &&
		left.overscanCount === right.overscanCount &&
		left.scrollRoot === right.scrollRoot
	);
};

const haveSameRangeItems = <ItemT,>(
	left: readonly ItemT[],
	right: readonly ItemT[],
	range: Range,
): boolean => {
	if (left === right) {
		return true;
	}

	for (let index = range.startIndex; index <= range.endIndex; index++) {
		if (left[index] !== right[index]) {
			return false;
		}
	}

	return true;
};

const readContainerMetrics = (
	container: HTMLElement,
	scrollRoot: RefObject<HTMLElement | null> | undefined,
): ContainerMetrics => {
	const rect = container.getBoundingClientRect();
	const root = scrollRoot?.current ?? null;
	const viewportTop = root ? root.getBoundingClientRect().top + root.clientTop : 0;
	const viewportBottom = viewportTop + (root ? root.clientHeight : window.innerHeight);

	// size is the viewport∩container intersection, so an off-screen list reports 0/partial height: this keeps
	// off-screen lists from over-mounting rows and disables prepend anchoring while out of view.
	return {
		containerTop: rect.top,
		viewport: {
			offset: Math.max(0, viewportTop - rect.top),
			size: Math.max(0, Math.min(viewportBottom, rect.bottom) - Math.max(viewportTop, rect.top)),
		},
		viewportTop,
	};
};

// read height off the entry rather than forcing synchronous layout on the hot measurement path.
const readBorderBoxHeight = (entry: ResizeObserverEntry): number => {
	const borderBox = entry.borderBoxSize?.[0];
	return borderBox !== undefined ? borderBox.blockSize : entry.target.getBoundingClientRect().height;
};

const scrollBy = (offset: number, scrollRoot: RefObject<HTMLElement | null> | undefined): void => {
	const root = scrollRoot?.current;
	// 'instant' so compensation scrolls never animate, even under an ancestor `scroll-behavior: smooth`.
	if (root) {
		root.scrollBy({ behavior: 'instant', top: offset });
	} else {
		window.scrollBy({ behavior: 'instant', top: offset });
	}
};

class VirtualizerStore<ItemT> {
	#options: VirtualizerOptions<ItemT>;
	#sourceOptions: VirtualizerOptions<ItemT>;

	#emitter = new SimpleEventEmitter<[]>();
	#indexByKey = new Map<string, number>();
	#keys: string[] = [];
	#sizes: number[] = [];
	#offsets: number[] = [0];
	#totalSize = 0;
	#measurements = new Map<string, number>();

	#viewport: Viewport;
	#scrollDirection: 1 | -1 = 1;
	#snapshot: VirtualizerSnapshot<ItemT>;

	#pinnedToRow = false;
	#pendingSnap: { key: string; targetTop: number } | null = null;

	#container: HTMLElement | null = null;
	#beforeSpacer: HTMLElement | null = null;
	#afterSpacer: HTMLElement | null = null;
	#lastBeforeSize = -1;
	#lastAfterSize = -1;
	#lastContentWidth = 0;

	#rowKeys = new WeakMap<Element, string>();
	#rowNodes = new Map<string, HTMLElement>();
	#rowResizeObserver: ResizeObserver | null = null;

	constructor(options: VirtualizerOptions<ItemT>) {
		this.#options = options;
		this.#sourceOptions = options;
		this.#viewport = {
			offset: 0,
			size: typeof window === 'undefined' ? 0 : window.innerHeight,
		};
		this.#rebuildLayout();
		this.#snapshot = this.#createSnapshot(options.enabled, this.#computeFreshRange());
	}

	getSnapshot = (): VirtualizerSnapshot<ItemT> => this.#snapshot;
	subscribe = (listener: () => void): (() => void) => this.#emitter.subscribe(listener);
	setContainer = (container: HTMLElement | null): void => {
		this.#container = container;
	};

	setBeforeSpacer = (node: HTMLElement | null): void => {
		this.#beforeSpacer = node;
		this.#lastBeforeSize = -1;
		this.#syncSpacers();
	};

	setAfterSpacer = (node: HTMLElement | null): void => {
		this.#afterSpacer = node;
		this.#lastAfterSize = -1;
		this.#syncSpacers();
	};

	setOptions(options: VirtualizerOptions<ItemT>): void {
		if (haveSameOptions(this.#sourceOptions, options)) {
			return;
		}
		this.#sourceOptions = options;

		if (!options.enabled) {
			// keep #options (and its frozen layout/viewport) on the last enabled render; only #sourceOptions
			// advances, so the next real change is still detected once focus returns.
			this.#pendingSnap = null;
			if (this.#snapshot.enabled) {
				this.#publish(false, this.#snapshot.range);
			}
			return;
		}

		const prevOptions = this.#options;
		const prevLen = this.#keys.length;
		const { data, estimateHeight, keyExtractor, overscanCount } = options;

		// fast path for unchanged data, identical keys, or append-only pagination (the dominant feed update).
		let samePrefix = data.length >= prevLen && estimateHeight === prevOptions.estimateHeight;
		if (samePrefix && (data !== prevOptions.data || keyExtractor !== prevOptions.keyExtractor)) {
			for (let index = 0; index < prevLen; index++) {
				if (keyExtractor(data[index]!, index) !== this.#keys[index]) {
					samePrefix = false;
					break;
				}
			}
		}

		this.#options = options;

		if (samePrefix) {
			if (data.length > prevLen) {
				this.#appendFrom(prevLen);
			}

			const currentRange = this.#snapshot.range;
			const nextRange =
				overscanCount !== prevOptions.overscanCount ? this.#computeFreshRange() : this.#computeNextRange();
			const rangeUnchanged =
				nextRange.startIndex === currentRange.startIndex && nextRange.endIndex === currentRange.endIndex;

			if (
				this.#snapshot.enabled &&
				rangeUnchanged &&
				haveSameRangeItems(this.#snapshot.data, data, currentRange)
			) {
				this.#syncSpacers();
				return;
			}

			this.#publish(true, nextRange);
			return;
		}

		// general update (prepend, deletion, reorder, or estimate change): keep the anchored row in the mounted
		// range so native scroll anchoring preserves its viewport position. snap explicitly via DOM top when
		// pinned at offset 0 (where native scroll anchoring suppresses) or without native support.
		this.#pendingSnap = null;
		const previousViewport = this.#viewport;
		const shouldAnchor =
			previousViewport.size > 0 && (this.#pinnedToRow || previousViewport.offset > 0.5) && prevLen > 0;

		let anchorKey: string | undefined;
		let previousAnchorOffset = 0;
		let targetTop: number | null = null;

		if (shouldAnchor) {
			const previousAnchorIndex = findIndexAtOffset(this.#offsets, prevLen, previousViewport.offset);
			anchorKey = this.#keys[previousAnchorIndex];
			previousAnchorOffset = this.#offsets[previousAnchorIndex]!;

			if (
				anchorKey !== undefined &&
				(!SUPPORTS_OVERFLOW_ANCHOR || (this.#pinnedToRow && previousViewport.offset <= 0.5))
			) {
				const node = this.#rowNodes.get(anchorKey);
				if (node !== undefined) {
					targetTop = node.getBoundingClientRect().top;
				}
			}
		}

		this.#rebuildLayout();
		this.#pruneMeasurements();

		if (shouldAnchor && anchorKey !== undefined) {
			const nextAnchorIndex = this.#indexByKey.get(anchorKey);
			if (nextAnchorIndex !== undefined) {
				const nextOffset = Math.max(
					0,
					this.#offsets[nextAnchorIndex]! + (previousViewport.offset - previousAnchorOffset),
				);
				this.#viewport = { offset: nextOffset, size: previousViewport.size };
				if (targetTop !== null) {
					this.#pendingSnap = { key: anchorKey, targetTop };
				}
			}
		}

		this.#publish(true, this.#computeFreshRange());
	}

	commit(snapshot: VirtualizerSnapshot<ItemT>): void {
		if (snapshot !== this.#snapshot || !snapshot.enabled) {
			return;
		}

		this.#syncSpacers();

		const pending = this.#pendingSnap;
		if (pending === null) {
			return;
		}
		this.#pendingSnap = null;

		const node = this.#rowNodes.get(pending.key);
		if (node === undefined) {
			return;
		}

		const drift = node.getBoundingClientRect().top - pending.targetTop;
		if (Math.abs(drift) >= 0.5) {
			scrollBy(drift, this.#options.scrollRoot);
		}
		if (!SUPPORTS_OVERFLOW_ANCHOR) {
			this.#captureMountedSizesBefore(pending.key);
		}
		this.#refreshViewport();
	}

	connect(): () => void {
		const container = this.#container;
		if (!container) {
			return () => {};
		}

		const rowObserver = new ResizeObserver((entries) => {
			this.#onRowResize(entries);
		});
		this.#rowResizeObserver = rowObserver;
		for (const node of this.#rowNodes.values()) {
			rowObserver.observe(node);
		}

		let animationFrame: number | undefined;
		const scheduleSync = () => {
			if (animationFrame !== undefined) {
				return;
			}
			animationFrame = requestAnimationFrame(() => {
				animationFrame = undefined;
				this.#syncViewport();
			});
		};

		const onScroll = () => {
			this.#syncViewport();
		};

		const root = this.#options.scrollRoot?.current ?? null;
		const scrollTarget = root ?? window;
		scrollTarget.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', scheduleSync);

		// track ancestor block sizes so our own row/spacer height changes don't trigger redundant viewport syncs,
		// while external layout shifts (e.g. a resizing ListHeaderComponent above the list) still wake us up.
		const lastBlockSizes = new WeakMap<Element, number>();
		const resizeObserver = new ResizeObserver((entries) => {
			let containerBlockDelta = 0;
			let needsSync = false;

			const containerEntry = entries.find((entry) => entry.target === container);
			if (containerEntry !== undefined) {
				const width = containerEntry.contentBoxSize?.[0]?.inlineSize ?? container.clientWidth;
				const height = readBorderBoxHeight(containerEntry);
				const prevHeight = lastBlockSizes.get(container);
				if (prevHeight !== undefined) {
					containerBlockDelta = height - prevHeight;
				}
				lastBlockSizes.set(container, height);

				// ignore width === 0 (e.g. hidden off-chain screen) so hiding never wipes offscreen measurements.
				if (width >= 0.5) {
					if (this.#lastContentWidth !== 0 && Math.abs(width - this.#lastContentWidth) >= 0.5) {
						this.#lastContentWidth = width;
						this.#invalidateOffscreenMeasurements();
						needsSync = true;
					} else {
						this.#lastContentWidth = width;
					}
				}
			}

			for (const entry of entries) {
				if (entry.target === container) {
					continue;
				}
				const height = readBorderBoxHeight(entry);
				const prevHeight = lastBlockSizes.get(entry.target);
				lastBlockSizes.set(entry.target, height);

				if (
					(entry.target === root && (prevHeight === undefined || Math.abs(height - prevHeight) >= 0.5)) ||
					(prevHeight !== undefined && Math.abs(height - prevHeight - containerBlockDelta) >= 0.5)
				) {
					needsSync = true;
				}
			}

			if (needsSync) {
				scheduleSync();
			}
		});

		let ancestor: HTMLElement | null = container;
		while (ancestor) {
			resizeObserver.observe(ancestor);
			if (ancestor === root) {
				break;
			}
			ancestor = ancestor.parentElement;
		}
		if (root && ancestor !== root) {
			resizeObserver.observe(root);
		}

		this.#syncViewport();

		return () => {
			if (animationFrame !== undefined) {
				cancelAnimationFrame(animationFrame);
			}
			rowObserver.disconnect();
			if (this.#rowResizeObserver === rowObserver) {
				this.#rowResizeObserver = null;
			}
			resizeObserver.disconnect();
			scrollTarget.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', scheduleSync);
		};
	}

	observeRow = (node: HTMLElement, key: string): (() => void) => {
		this.#rowKeys.set(node, key);
		this.#rowNodes.set(key, node);
		this.#rowResizeObserver?.observe(node);

		return () => {
			this.#rowKeys.delete(node);
			if (this.#rowNodes.get(key) === node) {
				this.#rowNodes.delete(key);
			}
			this.#rowResizeObserver?.unobserve(node);
		};
	};

	scrollToIndex = ({ index, offset = 0 }: { index: number; offset?: number }): boolean => {
		if (!this.#snapshot.enabled || !this.#container || index < 0 || index >= this.#keys.length) {
			return false;
		}

		this.#pinnedToRow = true;

		const key = this.#keys[index]!;
		const { containerTop, viewport, viewportTop } = readContainerMetrics(
			this.#container,
			this.#options.scrollRoot,
		);
		const nextOffset = this.#offsets[index]!;
		scrollBy(containerTop + nextOffset - viewportTop - offset, this.#options.scrollRoot);
		this.#viewport = { offset: Math.max(0, nextOffset - offset), size: viewport.size };
		this.#pendingSnap = { key, targetTop: viewportTop + offset };
		this.#publish(true, this.#computeFreshRange());
		return true;
	};

	// the list drove an absolute scroll; the scroll event that refreshes the viewport is async, so read the new
	// position now before a data change can anchor against the stale offset.
	syncViewportAfterScroll = (): void => {
		this.#pendingSnap = null;
		this.#pinnedToRow = false;
		this.#syncViewport();
	};

	#refreshViewport(): boolean {
		if (!this.#snapshot.enabled || !this.#container) {
			return false;
		}

		const { viewport: next } = readContainerMetrics(this.#container, this.#options.scrollRoot);
		if (
			Math.abs(this.#viewport.offset - next.offset) < 0.5 &&
			Math.abs(this.#viewport.size - next.size) < 0.5
		) {
			return false;
		}

		if (next.offset <= 0.5) {
			this.#scrollDirection = 1;
		} else if (next.offset + next.size >= this.#totalSize - 0.5) {
			this.#scrollDirection = -1;
		} else if (next.offset > this.#viewport.offset + 1) {
			this.#scrollDirection = 1;
		} else if (next.offset < this.#viewport.offset - 1) {
			this.#scrollDirection = -1;
		}

		this.#viewport = next;
		if (next.offset > 0.5) {
			this.#pinnedToRow = false;
		}
		return true;
	}

	#syncViewport(): void {
		if (!this.#refreshViewport()) {
			return;
		}

		const current = this.#snapshot.range;
		const nextRange = this.#computeNextRange();
		if (nextRange.startIndex === current.startIndex && nextRange.endIndex === current.endIndex) {
			return;
		}

		this.#publish(true, nextRange);
	}

	#onRowResize(entries: ResizeObserverEntry[]): void {
		if (!this.#snapshot.enabled) {
			return;
		}

		let minChangedIndex = Infinity;
		let scrollAdjustment = 0;

		for (const entry of entries) {
			if (!entry.target.isConnected) {
				continue;
			}
			const key = this.#rowKeys.get(entry.target);
			if (key === undefined) {
				continue;
			}
			const size = readBorderBoxHeight(entry);
			if (size < 0) {
				continue;
			}

			const index = this.#indexByKey.get(key);
			if (index === undefined) {
				continue;
			}

			const previousSize = this.#sizes[index]!;
			if (Math.abs(previousSize - size) < 0.5) {
				continue;
			}

			if (!SUPPORTS_OVERFLOW_ANCHOR && this.#offsets[index]! < this.#viewport.offset) {
				scrollAdjustment += size - previousSize;
			}

			this.#measurements.set(key, size);
			this.#sizes[index] = size;
			if (index < minChangedIndex) {
				minChangedIndex = index;
			}
		}

		if (minChangedIndex === Infinity) {
			return;
		}

		this.#recomputeOffsetsFrom(minChangedIndex);

		if (!SUPPORTS_OVERFLOW_ANCHOR && scrollAdjustment !== 0) {
			scrollBy(scrollAdjustment, this.#options.scrollRoot);
			this.#viewport = {
				offset: Math.max(0, this.#viewport.offset + scrollAdjustment),
				size: this.#viewport.size,
			};
		}

		const current = this.#snapshot.range;
		const nextRange = this.#computeNextRange();
		if (nextRange.startIndex !== current.startIndex || nextRange.endIndex !== current.endIndex) {
			this.#publish(true, nextRange);
		} else {
			this.#syncSpacers();
		}
	}

	// on browsers without native `overflow-anchor`, record heights of mounted rows before an already-snapped
	// target so their initial ResizeObserver delivery doesn't double-apply scroll compensation.
	#captureMountedSizesBefore(targetKey: string): void {
		const targetIndex = this.#indexByKey.get(targetKey);
		if (targetIndex === undefined) {
			return;
		}

		let minChangedIndex = Infinity;
		for (let index = this.#snapshot.range.startIndex; index < targetIndex; index++) {
			const key = this.#keys[index]!;
			const node = this.#rowNodes.get(key);
			if (node === undefined) {
				continue;
			}
			const size = node.getBoundingClientRect().height;
			if (Math.abs(this.#sizes[index]! - size) >= 0.5) {
				this.#measurements.set(key, size);
				this.#sizes[index] = size;
				if (index < minChangedIndex) {
					minChangedIndex = index;
				}
			}
		}

		if (minChangedIndex !== Infinity) {
			this.#recomputeOffsetsFrom(minChangedIndex);
		}
	}

	#invalidateOffscreenMeasurements(): void {
		if (!this.#snapshot.enabled || this.#keys.length === 0) {
			return;
		}

		// keep measurements for mounted rows: they re-measure through their own observers on the same resize.
		// drop every other key so stale wrong-width heights no longer feed offsets, totalSize, or scrollToIndex.
		const { endIndex, startIndex } = this.#snapshot.range;
		let minDroppedIndex = Infinity;
		let dropped = false;

		for (const key of this.#measurements.keys()) {
			const index = this.#indexByKey.get(key);
			if (index === undefined) {
				this.#measurements.delete(key);
				continue;
			}
			if (index < startIndex || index > endIndex) {
				this.#measurements.delete(key);
				this.#sizes[index] = this.#options.estimateHeight;
				if (index < minDroppedIndex) {
					minDroppedIndex = index;
				}
				dropped = true;
			}
		}
		if (!dropped) {
			return;
		}

		// CSS scroll anchoring suppresses on width changes by spec, so re-anchor explicitly while in view.
		const anchorIndex = findIndexAtOffset(this.#offsets, this.#keys.length, this.#viewport.offset);
		const previousAnchorOffset = this.#offsets[anchorIndex]!;
		this.#recomputeOffsetsFrom(minDroppedIndex);
		this.#syncSpacers();

		if (this.#viewport.size > 0) {
			const nextOffset = Math.max(
				0,
				this.#offsets[anchorIndex]! + (this.#viewport.offset - previousAnchorOffset),
			);
			const scrollAdjustment = nextOffset - this.#viewport.offset;
			if (scrollAdjustment !== 0) {
				scrollBy(scrollAdjustment, this.#options.scrollRoot);
			}
			this.#viewport = { offset: nextOffset, size: this.#viewport.size };
		}
	}

	#rebuildLayout(): void {
		this.#indexByKey.clear();
		this.#keys = [];
		this.#sizes = [];
		this.#offsets = [0];
		this.#totalSize = 0;
		this.#appendFrom(0);
	}

	#appendFrom(startIndex: number): void {
		const { data, estimateHeight, keyExtractor } = this.#options;
		let offset = this.#totalSize;

		for (let index = startIndex; index < data.length; index++) {
			const key = keyExtractor(data[index]!, index);
			const size = this.#measurements.get(key) ?? estimateHeight;
			this.#indexByKey.set(key, index);
			this.#keys.push(key);
			this.#sizes.push(size);
			offset += size;
			this.#offsets.push(offset);
		}
		this.#totalSize = offset;
	}

	#recomputeOffsetsFrom(fromIndex: number): void {
		let offset = this.#offsets[fromIndex]!;
		for (let index = fromIndex; index < this.#sizes.length; index++) {
			offset += this.#sizes[index]!;
			this.#offsets[index + 1] = offset;
		}
		this.#totalSize = offset;
	}

	#resolveDirection(vpStart: number, vpEnd: number): 1 | -1 {
		if (vpStart <= 0.5) {
			return 1;
		}
		if (vpEnd >= this.#totalSize - 0.5) {
			return -1;
		}
		return this.#scrollDirection;
	}

	#computeNextRange(): Range {
		const count = this.#keys.length;
		const vpSize = this.#viewport.size;
		const current = this.#snapshot.range;

		if (count > 0 && vpSize > 0 && current.endIndex >= current.startIndex && current.endIndex < count) {
			const vpStart = Math.max(0, this.#viewport.offset);
			const vpEnd = clamp(vpStart + vpSize, 0, this.#totalSize);
			const direction = this.#resolveDirection(vpStart, vpEnd);
			const topMin = direction === -1 ? vpSize * 0.75 : vpSize * 0.35;
			const botMin = direction === 1 ? vpSize * 0.75 : vpSize * 0.35;
			const curTop = this.#offsets[current.startIndex]!;
			const curBot = this.#offsets[current.endIndex + 1]!;
			const topOk = current.startIndex === 0 || vpStart - curTop >= topMin;
			const botOk = current.endIndex === count - 1 || curBot - vpEnd >= botMin;

			// hold the mounted window while both buffers exceed their minimum margin so steady scrolling and
			// back-and-forth reading skip React re-renders and row mount/unmount churn.
			if (topOk && botOk && curBot - curTop <= vpSize * 4.5) {
				return current;
			}
		}

		return this.#computeFreshRange();
	}

	#computeFreshRange(): Range {
		const count = this.#keys.length;
		if (count === 0) {
			return EMPTY_RANGE;
		}

		const overscanRows = Math.max(0, Math.floor(this.#options.overscanCount));
		const vpStart = Math.max(0, this.#viewport.offset);
		const vpSize = this.#viewport.size;
		const vpEnd = clamp(vpStart + vpSize, 0, this.#totalSize);

		// when the list is off-screen, keep only a small row-count edge buffer ready.
		if (vpSize === 0) {
			const visibleStart = findIndexAtOffset(this.#offsets, count, vpStart);
			return {
				startIndex: Math.max(0, visibleStart - overscanRows),
				endIndex: Math.min(count - 1, visibleStart + overscanRows),
			};
		}

		const direction = this.#resolveDirection(vpStart, vpEnd);
		const topTarget = direction === -1 ? vpSize * 1.5 : vpSize * 0.75;
		const botTarget = direction === 1 ? vpSize * 1.5 : vpSize * 0.75;

		const visibleStart = findIndexAtOffset(this.#offsets, count, vpStart);
		const visibleEnd = findIndexAtOffset(this.#offsets, count, vpEnd);
		const pixelStart = findIndexAtOffset(this.#offsets, count, Math.max(0, vpStart - topTarget));
		const pixelEnd = findIndexAtOffset(this.#offsets, count, clamp(vpEnd + botTarget, 0, this.#totalSize));

		return {
			startIndex: Math.min(pixelStart, Math.max(0, visibleStart - overscanRows)),
			endIndex: Math.max(pixelEnd, Math.min(count - 1, visibleEnd + overscanRows)),
		};
	}

	#syncSpacers(): void {
		const { endIndex, startIndex } = this.#snapshot.range;
		const beforeSize = this.#offsets[startIndex] ?? 0;
		const afterSize =
			endIndex === -1 ? this.#totalSize : Math.max(0, this.#totalSize - (this.#offsets[endIndex + 1] ?? 0));

		if (this.#beforeSpacer !== null && beforeSize !== this.#lastBeforeSize) {
			this.#lastBeforeSize = beforeSize;
			this.#beforeSpacer.style.height = `${beforeSize}px`;
		}
		if (this.#afterSpacer !== null && afterSize !== this.#lastAfterSize) {
			this.#lastAfterSize = afterSize;
			this.#afterSpacer.style.height = `${afterSize}px`;
		}
	}

	#pruneMeasurements(): void {
		if (this.#measurements.size <= this.#keys.length * 2) {
			return;
		}

		for (const key of this.#measurements.keys()) {
			if (!this.#indexByKey.has(key)) {
				this.#measurements.delete(key);
			}
		}
	}

	#createSnapshot(enabled: boolean, range: Range): VirtualizerSnapshot<ItemT> {
		return {
			data: this.#options.data,
			enabled,
			keys: this.#keys,
			range,
		};
	}

	#publish(enabled: boolean, range: Range): void {
		this.#snapshot = this.#createSnapshot(enabled, range);
		this.#emitter.emit();
	}
}

/**
 * renders only the contiguous item range around the active scroll viewport and preserves the first visible
 * keyed item when rows are prepended or removed.
 *
 * @param props virtualized list data, rendering, measurement, focus, and scrolling options
 * @returns the active row range bracketed by size-preserving spacers
 */
export function Virtualizer<ItemT>({
	data,
	enabled,
	estimateHeight,
	keyExtractor,
	overscanCount,
	ref,
	renderItem,
	scrollRoot,
}: VirtualizerProps<ItemT>) {
	const store = useConstant(
		() => new VirtualizerStore({ data, enabled, estimateHeight, keyExtractor, overscanCount, scrollRoot }),
	);
	const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot);

	useImperativeHandle(
		ref,
		() => ({ scrollToIndex: store.scrollToIndex, syncViewportAfterScroll: store.syncViewportAfterScroll }),
		[store],
	);

	useLayoutEffect(() => {
		store.setOptions({ data, enabled, estimateHeight, keyExtractor, overscanCount, scrollRoot });
	}, [data, enabled, estimateHeight, keyExtractor, overscanCount, scrollRoot, store]);

	useLayoutEffect(() => {
		store.commit(snapshot);
	}, [snapshot, store]);

	useEffect(() => {
		if (!enabled) {
			return;
		}
		return store.connect();
		// oxlint-disable-next-line react/exhaustive-effect-dependencies -- scrollRoot reconnects the store
	}, [enabled, scrollRoot, store]);

	const range = snapshot.range;
	const rows: ReactNode[] = [];

	for (let index = range.startIndex; index <= range.endIndex; index++) {
		const item = snapshot.data[index]!;
		const key = snapshot.keys[index]!;
		rows.push(
			<VirtualRow
				key={key}
				enabled={snapshot.enabled}
				index={index}
				item={item}
				itemKey={key}
				observeRow={store.observeRow}
				renderItem={renderItem}
			/>,
		);
	}

	return (
		<div ref={store.setContainer} className={css.virtualizer}>
			<div aria-hidden ref={store.setBeforeSpacer} className={css.spacer} />
			{rows}
			<div aria-hidden ref={store.setAfterSpacer} className={css.spacer} />
		</div>
	);
}

type VirtualRowProps<ItemT> = {
	enabled: boolean;
	index: number;
	item: ItemT;
	itemKey: string;
	observeRow: (node: HTMLElement, key: string) => () => void;
	renderItem: ListRenderItem<ItemT>;
};

// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- `memo` erases the type parameter
const VirtualRow = memo(function VirtualRow<ItemT>({
	enabled,
	index,
	item,
	itemKey,
	observeRow,
	renderItem,
}: VirtualRowProps<ItemT>) {
	const seen = use(ItemSeenContext);
	const nodeRef = useRef<HTMLDivElement | null>(null);

	// keep the row registered across `enabled` flips and `item` updates so focus-return anchors and
	// ResizeObserver bindings don't churn; `store.connect()` toggles observation on focus.
	const setRow = (node: HTMLDivElement | null) => {
		nodeRef.current = node;
		if (node === null) {
			return;
		}
		return observeRow(node, itemKey);
	};

	useEffect(() => {
		const node = nodeRef.current;
		if (!enabled || seen === null || node === null) {
			return;
		}
		return seen.register(node, item);
	}, [enabled, item, seen]);

	return (
		<div ref={setRow} className={css.row}>
			{renderItem({ index, item })}
		</div>
	);
}) as <ItemT>(props: VirtualRowProps<ItemT>) => ReactNode;
