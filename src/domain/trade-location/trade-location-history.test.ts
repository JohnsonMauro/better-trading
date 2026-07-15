import {describe, expect, it} from 'vitest';
import {
  addHistoryEntry,
  isLoggable,
  sameVisited,
  type TradeLocationHistoryEntry,
} from './trade-location-history';

function entry(id: string, slug: string): TradeLocationHistoryEntry {
  return {
    id,
    title: `t-${id}`,
    version: '1',
    type: 'search',
    league: 'Standard',
    slug,
    createdAt: 'now',
  };
}

describe('isLoggable', () => {
  it('requires every part to be present', () => {
    expect(
      isLoggable({
        version: '1',
        type: 'search',
        league: 'Standard',
        slug: 'abc',
      }),
    ).toBe(true);
    expect(
      isLoggable({version: '1', type: 'search', league: 'Standard', slug: ''}),
    ).toBe(false);
    expect(isLoggable({version: '1', type: 'search'})).toBe(false);
  });
});

describe('sameVisited', () => {
  it('compares the four coordinates', () => {
    expect(sameVisited(entry('a', 'x'), entry('b', 'x'))).toBe(true);
    expect(sameVisited(entry('a', 'x'), entry('b', 'y'))).toBe(false);
  });
});

describe('addHistoryEntry', () => {
  it('prepends a new entry', () => {
    const result = addHistoryEntry([entry('1', 'x')], entry('2', 'y'));
    expect(result.map((e) => e.id)).toEqual(['2', '1']);
  });

  it('skips a duplicate of the most recent entry', () => {
    const entries = [entry('1', 'x')];
    expect(addHistoryEntry(entries, entry('2', 'x'))).toBe(entries);
  });

  it('caps the list length', () => {
    const seed = Array.from({length: 3}, (_, i) =>
      entry(String(i), `slug-${i}`),
    );
    const result = addHistoryEntry(seed, entry('new', 'fresh'), 3);
    expect(result).toHaveLength(3);
    expect(result[0]?.id).toBe('new');
    expect(result.at(-1)?.id).toBe('1');
  });

  it('does not mutate the input', () => {
    const seed = [entry('1', 'x')];
    addHistoryEntry(seed, entry('2', 'y'));
    expect(seed).toHaveLength(1);
  });
});
