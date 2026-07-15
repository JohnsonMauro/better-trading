import {afterEach, describe, expect, it, vi} from 'vitest';
import {
  defineHistoryView,
  BT_HISTORY_TAG,
  type BtHistoryView,
  type HistoryViewDeps,
} from './history-view';
import type {HistoryDeps} from '../../application/history/history-use-cases';
import type {TradeHistoryRepository} from '../../domain/trade-location/trade-history-repository';
import type {TradeLocationHistoryEntry} from '../../domain/trade-location/trade-location-history';

function entry(id: string, title: string): TradeLocationHistoryEntry {
  return {
    id,
    title,
    version: '1',
    type: 'search',
    league: 'Standard',
    slug: `slug-${id}`,
    createdAt: '2026-07-15T11:00:00Z',
  };
}

function makeDeps(seed: TradeLocationHistoryEntry[]): {
  deps: HistoryViewDeps;
  opened: TradeLocationHistoryEntry[];
  repo: TradeHistoryRepository;
} {
  let entries = [...seed];
  const repo: TradeHistoryRepository = {
    read: () => Promise.resolve([...entries]),
    write: (next) => ((entries = [...next]), Promise.resolve()),
    clear: () => ((entries = []), Promise.resolve()),
  };
  const history: HistoryDeps = {
    repository: repo,
    clock: {nowUtcString: () => 'now'},
    idGenerator: {generate: () => 'x'},
  };
  const opened: TradeLocationHistoryEntry[] = [];
  return {
    deps: {
      history,
      openEntry: (e) => opened.push(e),
      now: () => Date.parse('2026-07-15T12:00:00Z'),
    },
    opened,
    repo,
  };
}

function mount(deps: HistoryViewDeps): BtHistoryView {
  defineHistoryView();
  const view = document.createElement(BT_HISTORY_TAG) as BtHistoryView;
  document.body.append(view);
  view.configure(deps);
  return view;
}

const shadow = (view: BtHistoryView) => view.shadowRoot!;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('BtHistoryView', () => {
  it('shows the empty state', async () => {
    const {deps} = makeDeps([]);
    const view = mount(deps);
    await view.refresh();
    expect(shadow(view).querySelector('.bt-empty')).not.toBeNull();
  });

  it('lists entries with a relative time', async () => {
    const {deps} = makeDeps([entry('1', 'Rare ring')]);
    const view = mount(deps);
    await view.refresh();

    expect(shadow(view).querySelector('.bt-entry-title')?.textContent).toBe(
      'Rare ring',
    );
    expect(shadow(view).querySelector('.bt-entry-time')?.textContent).toContain(
      'hour',
    );
  });

  it('opens an entry', async () => {
    const {deps, opened} = makeDeps([entry('1', 'Rare ring')]);
    const view = mount(deps);
    await view.refresh();

    shadow(view).querySelector<HTMLButtonElement>('.bt-entry-title')!.click();
    expect(opened).toHaveLength(1);
    expect(opened[0]?.id).toBe('1');
  });

  it('clears history', async () => {
    const {deps} = makeDeps([entry('1', 'a'), entry('2', 'b')]);
    const view = mount(deps);
    await view.refresh();

    shadow(view)
      .querySelector<HTMLButtonElement>('.bt-history-toolbar button')!
      .click();
    await vi.waitFor(() =>
      expect(shadow(view).querySelector('.bt-empty')).not.toBeNull(),
    );
  });
});
