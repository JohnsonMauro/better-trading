import {beforeEach, describe, expect, it} from 'vitest';
import {
  deleteBookmark,
  findBookmarkByLocation,
  reorderBookmarks,
  saveBookmark,
  toggleBookmarkCompletion,
} from './bookmark-use-cases';
import {InMemoryBookmarksRepository} from './in-memory-bookmarks-repository';
import type {BookmarksDeps} from './deps';
import type {
  Bookmark,
  SavedTradeLocation,
} from '../../domain/bookmarks/bookmark';
import type {BookmarkFolder} from '../../domain/bookmarks/bookmark-folder';

const FIXED_TIME = 'Mon, 14 Jul 2026 22:00:00 GMT';
const LOC: SavedTradeLocation = {version: '1', type: 'search', slug: 'abc'};

function makeDeps(repository: InMemoryBookmarksRepository): BookmarksDeps {
  let counter = 0;
  return {
    repository,
    clock: {nowUtcString: () => FIXED_TIME},
    idGenerator: {generate: () => `b-${++counter}`},
  };
}

function folder(id: string, archivedAt: string | null = null): BookmarkFolder {
  return {id, title: id, version: '1', icon: null, archivedAt};
}

function bookmark(
  id: string,
  title: string,
  completedAt: string | null = null,
): Bookmark {
  return {id, title, location: LOC, completedAt};
}

describe('bookmark use-cases', () => {
  let repo: InMemoryBookmarksRepository;
  let deps: BookmarksDeps;

  beforeEach(() => {
    repo = new InMemoryBookmarksRepository({folders: [folder('f1')]});
    deps = makeDeps(repo);
  });

  it('creates a bookmark with a generated id and no completion', async () => {
    const saved = await saveBookmark(deps, 'f1', {
      title: 'Boots',
      location: LOC,
    });

    expect(saved).toEqual({
      id: 'b-1',
      title: 'Boots',
      location: LOC,
      completedAt: null,
    });
    expect(await repo.findBookmarks('f1')).toEqual([saved]);
  });

  it('updates a bookmark while preserving its completion state', async () => {
    await repo.saveBookmarks('f1', [bookmark('b1', 'old', FIXED_TIME)]);

    const updated = await saveBookmark(deps, 'f1', {
      id: 'b1',
      title: 'new',
      location: LOC,
    });

    expect(updated).toEqual({
      id: 'b1',
      title: 'new',
      location: LOC,
      completedAt: FIXED_TIME,
    });
    expect(await repo.findBookmarks('f1')).toEqual([updated]);
  });

  it('deletes a bookmark', async () => {
    await repo.saveBookmarks('f1', [bookmark('b1', 'a'), bookmark('b2', 'b')]);
    await deleteBookmark(deps, 'f1', 'b1');
    expect((await repo.findBookmarks('f1')).map((b) => b.id)).toEqual(['b2']);
  });

  it('reorders bookmarks', async () => {
    await repo.saveBookmarks('f1', [bookmark('b1', 'a'), bookmark('b2', 'b')]);
    await reorderBookmarks(deps, 'f1', ['b2', 'b1']);
    expect((await repo.findBookmarks('f1')).map((b) => b.id)).toEqual([
      'b2',
      'b1',
    ]);
  });

  it('toggles completion on and off', async () => {
    await repo.saveBookmarks('f1', [bookmark('b1', 'a')]);

    const done = await toggleBookmarkCompletion(deps, 'f1', 'b1');
    expect(done?.completedAt).toBe(FIXED_TIME);

    const undone = await toggleBookmarkCompletion(deps, 'f1', 'b1');
    expect(undone?.completedAt).toBeNull();
  });

  describe('findBookmarkByLocation', () => {
    it('returns null when nothing matches', async () => {
      expect(await findBookmarkByLocation(deps, LOC)).toBeNull();
    });

    it('prefers a match in an unarchived folder', async () => {
      repo = new InMemoryBookmarksRepository({
        folders: [folder('archived', FIXED_TIME), folder('active')],
        bookmarks: {
          archived: [bookmark('b1', 'A')],
          active: [bookmark('b2', 'B')],
        },
      });
      deps = makeDeps(repo);

      const match = await findBookmarkByLocation(deps, LOC);
      expect(match?.folder.id).toBe('active');
      expect(match?.bookmark.id).toBe('b2');
    });

    it('breaks ties by title for a stable result', async () => {
      repo = new InMemoryBookmarksRepository({
        folders: [folder('f1')],
        bookmarks: {f1: [bookmark('b2', 'Zeta'), bookmark('b1', 'Alpha')]},
      });
      deps = makeDeps(repo);

      const match = await findBookmarkByLocation(deps, LOC);
      expect(match?.bookmark.title).toBe('Alpha');
    });
  });
});
