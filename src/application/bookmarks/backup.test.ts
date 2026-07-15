import {describe, expect, it} from 'vitest';
import {generateBackup, restoreBackup} from './backup';
import {InMemoryBookmarksRepository} from './in-memory-bookmarks-repository';
import type {BookmarksDeps} from './deps';
import type {Bookmark} from '../../domain/bookmarks/bookmark';
import type {BookmarkFolder} from '../../domain/bookmarks/bookmark-folder';

const FIXED_TIME = 'Mon, 14 Jul 2026 22:00:00 GMT';

function makeDeps(repository: InMemoryBookmarksRepository): BookmarksDeps {
  let counter = 0;
  return {
    repository,
    clock: {nowUtcString: () => FIXED_TIME},
    idGenerator: {generate: () => `gen-${++counter}`},
  };
}

const bm = (id: string, title: string): Bookmark => ({
  id,
  title,
  location: {version: '1', type: 'search', slug: `slug-${id}`},
  completedAt: null,
});

const activeFolder: BookmarkFolder = {
  id: 'f1',
  title: 'Active',
  version: '1',
  icon: 'chaos',
  archivedAt: null,
};
const archivedFolder: BookmarkFolder = {
  id: 'f2',
  title: 'Archived',
  version: '2',
  icon: null,
  archivedAt: FIXED_TIME,
};

function seededRepo(): InMemoryBookmarksRepository {
  return new InMemoryBookmarksRepository({
    folders: [activeFolder, archivedFolder],
    bookmarks: {
      f1: [bm('a', 'Alpha'), bm('b', 'Beta')],
      f2: [bm('c', 'Gamma')],
    },
  });
}

describe('backup', () => {
  it('splits active and archived into two sections', async () => {
    const blob = await generateBackup(makeDeps(seededRepo()));
    const [active, archived] = blob.split('\n--------------------\n');

    expect(active?.split('\n').filter(Boolean)).toHaveLength(1); // one active folder
    expect(archived?.split('\n').filter(Boolean)).toHaveLength(1); // one archived folder
  });

  it('round-trips folders and bookmarks into a fresh repository', async () => {
    const blob = await generateBackup(makeDeps(seededRepo()));

    const fresh = new InMemoryBookmarksRepository();
    const ok = await restoreBackup(makeDeps(fresh), blob);
    expect(ok).toBe(true);

    const folders = await fresh.findAllFolders();
    expect(folders.map((f) => f.title).sort()).toEqual(['Active', 'Archived']);

    const restoredArchived = folders.find((f) => f.title === 'Archived');
    expect(restoredArchived?.archivedAt).toBe(FIXED_TIME);

    const restoredActive = folders.find((f) => f.title === 'Active');
    const activeBookmarks = await fresh.findBookmarks(restoredActive?.id ?? '');
    expect(activeBookmarks.map((b) => b.title).sort()).toEqual([
      'Alpha',
      'Beta',
    ]);
  });

  it('returns false for unrestorable input', async () => {
    const ok = await restoreBackup(
      makeDeps(new InMemoryBookmarksRepository()),
      'garbage without valid folders',
    );
    expect(ok).toBe(false);
  });
});
