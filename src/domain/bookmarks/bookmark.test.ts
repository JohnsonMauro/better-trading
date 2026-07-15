import {describe, expect, it} from 'vitest';
import {
  createBookmark,
  isCompleted,
  renameBookmark,
  toggleCompletion,
  type SavedTradeLocation,
} from './bookmark';
import type {Clock} from '../shared/clock';

const LOCATION: SavedTradeLocation = {
  version: '1',
  type: 'search',
  slug: 'abc123',
};
const FIXED_TIME = 'Mon, 14 Jul 2026 22:00:00 GMT';
const clock: Clock = {nowUtcString: () => FIXED_TIME};

describe('bookmark', () => {
  it('creates an incomplete bookmark', () => {
    const bookmark = createBookmark({
      id: 'b1',
      title: 'Chaos res boots',
      location: LOCATION,
    });

    expect(bookmark).toEqual({
      id: 'b1',
      title: 'Chaos res boots',
      location: LOCATION,
      completedAt: null,
    });
    expect(isCompleted(bookmark)).toBe(false);
  });

  it('renames without mutating the original', () => {
    const original = createBookmark({
      id: 'b1',
      title: 'old',
      location: LOCATION,
    });
    const renamed = renameBookmark(original, 'new');

    expect(renamed.title).toBe('new');
    expect(original.title).toBe('old');
  });

  it('toggles completion on with the clock timestamp', () => {
    const bookmark = createBookmark({id: 'b1', title: 't', location: LOCATION});
    const completed = toggleCompletion(bookmark, clock);

    expect(completed.completedAt).toBe(FIXED_TIME);
    expect(isCompleted(completed)).toBe(true);
    expect(bookmark.completedAt).toBeNull(); // original untouched
  });

  it('toggles completion off', () => {
    const completed = {
      id: 'b1',
      title: 't',
      location: LOCATION,
      completedAt: FIXED_TIME,
    };
    const cleared = toggleCompletion(completed, clock);

    expect(cleared.completedAt).toBeNull();
    expect(isCompleted(cleared)).toBe(false);
  });
});
