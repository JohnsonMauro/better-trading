// DOM adapter: watches the trade result list and drives per-row enhancement.
// Ports the legacy `item-results/enhance` service — a MutationObserver on the
// trade app subtree, the `.resultset > div.row[data-id]:not([bt-enhanced])`
// selector, the exchange-view skip, and the `bt-enhanced` marker that makes
// enhancement idempotent. Parsing is delegated to `parseItemElement`; what to
// do with each parsed item is the injected `handler` (UI rendering lives in the
// ui layer, keeping this file DOM-plumbing only).

import type {ParsedItem} from '../../domain/item-results/item';
import {parseItemElement} from './item-element';

export type ItemRowHandler = (
  row: HTMLElement,
  item: ParsedItem,
) => void | Promise<void>;

export interface ResultObserverOptions {
  readonly document?: Document;
}

const ROW_SELECTOR = '.resultset > div.row[data-id]:not([bt-enhanced])';
const ENHANCED_ATTR = 'bt-enhanced';
const TRADE_APP_ID = 'trade';

export class ResultObserver {
  private readonly document: Document;
  private readonly handler: ItemRowHandler;
  private observer: MutationObserver | null = null;
  private running = false;

  constructor(handler: ItemRowHandler, options: ResultObserverOptions = {}) {
    this.handler = handler;
    this.document = options.document ?? document;
  }

  // Observes the trade app for result mutations. No-op if the trade app is not
  // present (e.g. the script ran on a non-result page).
  connect(): boolean {
    const root = this.document.getElementById(TRADE_APP_ID)?.parentElement;
    if (!root) return false;

    this.observer = new MutationObserver(() => {
      void this.enhanceNewRows();
    });
    this.observer.observe(root, {childList: true, subtree: true});
    void this.enhanceNewRows();

    return true;
  }

  disconnect(): void {
    this.observer?.disconnect();
    this.observer = null;
  }

  // Enhances every not-yet-enhanced result row once. Public so callers/tests can
  // trigger a pass without waiting on the observer. Re-entrancy guarded so
  // overlapping mutation callbacks don't double-process a row.
  async enhanceNewRows(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      const rows = Array.from(
        this.document.querySelectorAll<HTMLElement>(ROW_SELECTOR),
      );
      if (rows.length === 0) return;
      // Exchange (bulk) results use a different layout the item enhancers don't
      // apply to; the legacy code skipped the whole batch on this signal.
      if (rows[0]?.classList.contains('exchange')) return;

      for (const row of rows) {
        const item = parseItemElement(row);
        await this.handler(row, item);
        row.toggleAttribute(ENHANCED_ATTR, true);
      }
    } finally {
      this.running = false;
    }
  }
}
