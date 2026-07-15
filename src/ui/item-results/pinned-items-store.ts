// In-memory session store for pinned trade results. Ports the legacy
// `item-results/enhancers/pinnable` service's state: pins are NOT persisted —
// they hold cloned DOM nodes and live only as long as the current results are
// on screen (a new search/refresh discards them). The store owns the pinned map,
// notifies subscribers on change, and keeps the `bt-pinned` marker class on the
// result rows in sync (that class drives the pin/unpin button label via CSS).

// A pinned entry keeps clones of the three parts of a result row the view
// re-displays: the item tooltip (`.middle`), the rendered icon (`.itemRendered`)
// and the price (`.details .price`). These are trade-site markup, so the view
// must render them in the document light DOM (not shadow) to keep the site's CSS.
export interface PinnedItem {
  readonly id: string;
  readonly pinnedAt: string;
  readonly popup: HTMLElement;
  readonly icon: HTMLElement;
  readonly price: HTMLElement;
}

export type PinnedItemsListener = () => void;

const PINNED_CLASS = 'bt-pinned';
const ENHANCED_SELECTOR = '[bt-enhanced]';

export class PinnedItemsStore {
  private readonly items = new Map<string, PinnedItem>();
  private readonly listeners = new Set<PinnedItemsListener>();

  constructor(
    private readonly doc: Document = document,
    private readonly nowIso: () => string = () => new Date().toISOString(),
  ) {}

  // Insertion order == pin order == chronological, so no explicit sort needed.
  list(): PinnedItem[] {
    return [...this.items.values()];
  }

  has(id: string): boolean {
    return this.items.has(id);
  }

  get isEmpty(): boolean {
    return this.items.size === 0;
  }

  // Pins the row if unpinned, unpins it otherwise. No-op if the row lacks a
  // `data-id` or its clonable parts are missing (matches the legacy guard, which
  // alerted; here there is no flash system, so we skip silently).
  toggle(row: HTMLElement): void {
    const id = row.dataset.id;
    if (!id) return;

    if (this.items.has(id)) {
      this.items.delete(id);
    } else {
      const item = this.createPinnedItem(id, row);
      if (!item) return;
      this.items.set(id, item);
    }

    this.notify();
  }

  unpin(id: string): void {
    if (!this.items.delete(id)) return;
    this.notify();
  }

  clear(): void {
    if (this.items.size === 0) return;
    this.items.clear();
    this.notify();
  }

  subscribe(listener: PinnedItemsListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private createPinnedItem(id: string, row: HTMLElement): PinnedItem | null {
    const popup = row.querySelector<HTMLElement>('.middle');
    const icon = row.querySelector<HTMLElement>('.itemRendered');
    const price = row.querySelector<HTMLElement>('.details .price');
    if (!popup || !icon || !price) return null;

    return {
      id,
      pinnedAt: this.nowIso(),
      popup: popup.cloneNode(true) as HTMLElement,
      icon: icon.cloneNode(true) as HTMLElement,
      price: price.cloneNode(true) as HTMLElement,
    };
  }

  private notify(): void {
    this.updatePinnedCss();
    for (const listener of this.listeners) listener();
  }

  // Reflect the pinned set onto the live result rows so the pin button flips
  // its label and the row keeps its pinned glow.
  private updatePinnedCss(): void {
    for (const row of this.doc.querySelectorAll<HTMLElement>(
      ENHANCED_SELECTOR,
    )) {
      const {id} = row.dataset;
      row.classList.toggle(
        PINNED_CLASS,
        id !== undefined && this.items.has(id),
      );
    }
  }
}
