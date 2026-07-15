import {afterEach, describe, expect, it, vi} from 'vitest';
import {TradeLocationObserver} from './location-observer';
import type {TradeLocationChange} from './location-observer';

// Minimal Window stand-in: we control the URL and focus state, and delegate
// timers to the global (fake) clock so polling is deterministic.
class FakeWindow {
  location = {href: 'https://www.pathofexile.com/'};
  focused = true;
  private readonly handlers: Record<string, Array<() => void>> = {};
  readonly document = {hasFocus: (): boolean => this.focused};

  setTimeout = (fn: () => void, ms: number): number =>
    globalThis.setTimeout(fn, ms);
  clearTimeout = (id: number): void => globalThis.clearTimeout(id);

  addEventListener = (type: string, fn: () => void): void => {
    (this.handlers[type] ??= []).push(fn);
  };
  removeEventListener = (type: string, fn: () => void): void => {
    this.handlers[type] = (this.handlers[type] ?? []).filter((h) => h !== fn);
  };
  dispatch(type: string): void {
    for (const fn of this.handlers[type] ?? []) fn();
  }
}

function makeObserver(win: FakeWindow) {
  return new TradeLocationObserver({
    window: win as unknown as Window,
    pollIntervalMs: 500,
  });
}

afterEach(() => {
  vi.useRealTimers();
});

describe('TradeLocationObserver', () => {
  it('parses the current location on construction', () => {
    const win = new FakeWindow();
    win.location.href =
      'https://www.pathofexile.com/trade/search/Standard/abc123';

    expect(makeObserver(win).location).toEqual({
      game: 'poe1',
      type: 'search',
      league: 'Standard',
      slug: 'abc123',
    });
  });

  it('emits previous and current when the URL changes on check', () => {
    const win = new FakeWindow();
    win.location.href = 'https://www.pathofexile.com/trade/search/Standard';
    const observer = makeObserver(win);

    const changes: TradeLocationChange[] = [];
    observer.subscribe((c) => changes.push(c));

    win.location.href = 'https://www.pathofexile.com/trade2/exchange/Hardcore';
    observer.check();

    expect(changes).toHaveLength(1);
    expect(changes[0]?.previous).toEqual({
      game: 'poe1',
      type: 'search',
      league: 'Standard',
      slug: null,
    });
    expect(changes[0]?.current).toEqual({
      game: 'poe2',
      type: 'exchange',
      league: 'Hardcore',
      slug: null,
    });
    expect(observer.location).toEqual(changes[0]?.current);
  });

  it('does not emit when the location is unchanged', () => {
    const win = new FakeWindow();
    win.location.href = 'https://www.pathofexile.com/trade/search/Standard/abc';
    const observer = makeObserver(win);

    const listener = vi.fn();
    observer.subscribe(listener);
    observer.check();
    win.location.href =
      'https://www.pathofexile.com/trade/search/Standard/abc?ignored=1';
    observer.check();

    expect(listener).not.toHaveBeenCalled();
  });

  it('emits when navigating away from the trade site (current becomes null)', () => {
    const win = new FakeWindow();
    win.location.href = 'https://www.pathofexile.com/trade/search/Standard/abc';
    const observer = makeObserver(win);

    const listener = vi.fn();
    observer.subscribe(listener);
    win.location.href = 'https://www.pathofexile.com/account';
    observer.check();

    expect(listener).toHaveBeenCalledWith({
      previous: {game: 'poe1', type: 'search', league: 'Standard', slug: 'abc'},
      current: null,
    });
    expect(observer.location).toBeNull();
  });

  it('stops notifying after unsubscribe', () => {
    const win = new FakeWindow();
    const observer = makeObserver(win);
    const listener = vi.fn();
    const unsubscribe = observer.subscribe(listener);

    unsubscribe();
    win.location.href = 'https://www.pathofexile.com/trade/search/Standard/abc';
    observer.check();

    expect(listener).not.toHaveBeenCalled();
  });

  it('polls on an interval while focused', () => {
    vi.useFakeTimers();
    const win = new FakeWindow();
    win.location.href = 'https://www.pathofexile.com/trade/search/Standard';
    const observer = makeObserver(win);
    const listener = vi.fn();
    observer.subscribe(listener);

    observer.connect();
    win.location.href =
      'https://www.pathofexile.com/trade/search/Standard/found';
    vi.advanceTimersByTime(500);

    expect(listener).toHaveBeenCalledTimes(1);
    observer.disconnect();
  });

  it('does not start polling while the tab is blurred', () => {
    vi.useFakeTimers();
    const win = new FakeWindow();
    win.focused = false;
    const observer = makeObserver(win);
    const listener = vi.fn();
    observer.subscribe(listener);

    observer.connect();
    win.location.href = 'https://www.pathofexile.com/trade/search/Standard/x';
    vi.advanceTimersByTime(2000);

    expect(listener).not.toHaveBeenCalled();

    // Regaining focus resumes polling.
    win.focused = true;
    win.dispatch('focus');
    vi.advanceTimersByTime(500);
    expect(listener).toHaveBeenCalledTimes(1);
    observer.disconnect();
  });

  it('parks the timer on blur and resumes on focus', () => {
    vi.useFakeTimers();
    const win = new FakeWindow();
    win.location.href = 'https://www.pathofexile.com/trade/search/Standard';
    const observer = makeObserver(win);
    const listener = vi.fn();
    observer.subscribe(listener);
    observer.connect();

    win.dispatch('blur');
    win.location.href =
      'https://www.pathofexile.com/trade/search/Standard/late';
    vi.advanceTimersByTime(2000);
    expect(listener).not.toHaveBeenCalled();

    win.dispatch('focus');
    vi.advanceTimersByTime(500);
    expect(listener).toHaveBeenCalledTimes(1);
    observer.disconnect();
  });
});
