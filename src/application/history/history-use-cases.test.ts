import {describe, expect, it} from 'vitest';
import {
  recordVisit,
  getHistory,
  clearHistory,
  type HistoryDeps,
} from './history-use-cases';
import type {TradeHistoryRepository} from '../../domain/trade-location/trade-history-repository';
import type {
  TradeLocationHistoryEntry,
  VisitedLocation,
} from '../../domain/trade-location/trade-location-history';

function makeDeps(seed: TradeLocationHistoryEntry[] = []): {
  deps: HistoryDeps;
  repo: TradeHistoryRepository;
} {
  let entries = [...seed];
  const repo: TradeHistoryRepository = {
    read: () => Promise.resolve([...entries]),
    write: (next) => {
      entries = [...next];
      return Promise.resolve();
    },
    clear: () => {
      entries = [];
      return Promise.resolve();
    },
  };
  let counter = 0;
  const deps: HistoryDeps = {
    repository: repo,
    clock: {nowUtcString: () => 'now'},
    idGenerator: {generate: () => `id-${++counter}`},
  };
  return {deps, repo};
}

const loc: VisitedLocation = {
  version: '1',
  type: 'search',
  league: 'Standard',
  slug: 'abc',
};

describe('recordVisit', () => {
  it('records a complete visit with generated id/timestamp', async () => {
    const {deps} = makeDeps();
    const entry = await recordVisit(deps, loc, 'Rare boots');

    expect(entry).toMatchObject({
      title: 'Rare boots',
      slug: 'abc',
      id: 'id-1',
      createdAt: 'now',
    });
    expect(await getHistory(deps)).toHaveLength(1);
  });

  it('ignores incomplete locations', async () => {
    const {deps} = makeDeps();
    expect(
      await recordVisit(deps, {version: '1', type: 'search'}, 'x'),
    ).toBeNull();
    expect(await getHistory(deps)).toHaveLength(0);
  });

  it('does not record a duplicate of the most recent visit', async () => {
    const {deps} = makeDeps();
    await recordVisit(deps, loc, 'first');
    const second = await recordVisit(deps, loc, 'again');

    expect(second).toBeNull();
    expect(await getHistory(deps)).toHaveLength(1);
  });
});

describe('clearHistory', () => {
  it('empties the list', async () => {
    const {deps} = makeDeps();
    await recordVisit(deps, loc, 'x');
    await clearHistory(deps);
    expect(await getHistory(deps)).toHaveLength(0);
  });
});
