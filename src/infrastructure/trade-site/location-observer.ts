// DOM adapter: watches the trade site's URL and emits a change whenever the
// user navigates to a different search/exchange. The trade app is a SPA that
// rewrites the URL through the history API without firing a reliable event, so
// (like the legacy `trade-location` service) this polls `location.href` while
// the tab is focused and parks the timer while it is blurred.
//
// Parsing is delegated to the pure domain `parseTradeLocation`; this file owns
// only the browser plumbing (polling, focus/blur, listener fan-out). `window`
// and the poll interval are injectable so it stays unit-testable.

import type {TradeLocation} from '../../domain/trade-location/trade-location';
import {parseTradeLocation} from '../../domain/trade-location/trade-location';

export interface TradeLocationChange {
  readonly previous: TradeLocation | null;
  readonly current: TradeLocation | null;
}

export type TradeLocationListener = (change: TradeLocationChange) => void;

export interface TradeLocationObserverOptions {
  readonly window?: Window;
  readonly pollIntervalMs?: number;
}

const DEFAULT_POLL_INTERVAL_MS = 500;

export class TradeLocationObserver {
  private readonly window: Window;
  private readonly pollIntervalMs: number;
  private readonly listeners = new Set<TradeLocationListener>();
  private currentLocation: TradeLocation | null;
  private timer: number | null = null;

  private readonly handleFocus = (): void => this.start();
  private readonly handleBlur = (): void => this.stop();

  constructor(options: TradeLocationObserverOptions = {}) {
    this.window = options.window ?? window;
    this.pollIntervalMs = options.pollIntervalMs ?? DEFAULT_POLL_INTERVAL_MS;
    this.currentLocation = this.read();
  }

  get location(): TradeLocation | null {
    return this.currentLocation;
  }

  // Registers a listener; returns an unsubscribe fn.
  subscribe(listener: TradeLocationListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  // Wires focus/blur and begins polling if the tab is focused.
  connect(): void {
    this.window.addEventListener('focus', this.handleFocus);
    this.window.addEventListener('blur', this.handleBlur);
    this.start();
  }

  // Tears everything down: listeners, timer, and event handlers.
  disconnect(): void {
    this.window.removeEventListener('focus', this.handleFocus);
    this.window.removeEventListener('blur', this.handleBlur);
    this.stop();
    this.listeners.clear();
  }

  start(): void {
    if (this.timer !== null) return; // already polling
    if (!this.window.document.hasFocus()) return;

    this.poll();
  }

  stop(): void {
    if (this.timer === null) return;

    this.window.clearTimeout(this.timer);
    this.timer = null;
  }

  // Reads the current URL and emits a change if it differs. Public so callers
  // and tests can force a synchronous check outside the polling cadence.
  check(): void {
    const next = this.read();
    if (sameLocation(this.currentLocation, next)) return;

    const change: TradeLocationChange = {
      previous: this.currentLocation,
      current: next,
    };
    this.currentLocation = next;
    for (const listener of this.listeners) listener(change);
  }

  private poll(): void {
    this.check();
    this.timer = this.window.setTimeout(() => this.poll(), this.pollIntervalMs);
  }

  private read(): TradeLocation | null {
    return parseTradeLocation(this.window.location.href);
  }
}

function sameLocation(
  a: TradeLocation | null,
  b: TradeLocation | null,
): boolean {
  if (a === b) return true;
  if (a === null || b === null) return false;

  return (
    a.game === b.game &&
    a.type === b.type &&
    a.league === b.league &&
    a.slug === b.slug
  );
}
