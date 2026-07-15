import {describe, expect, it} from 'vitest';
import {exportFolder, importFolder} from './folder-transfer';
import {InMemoryBookmarksRepository} from './in-memory-bookmarks-repository';
import type {BookmarksDeps} from './deps';
import type {Bookmark} from '../../domain/bookmarks/bookmark';
import type {BookmarkFolder} from '../../domain/bookmarks/bookmark-folder';
import {deserializeFolder} from '../../domain/bookmarks/folder-transfer';

function makeDeps(repository: InMemoryBookmarksRepository): BookmarksDeps {
  let counter = 0;
  return {
    repository,
    clock: {nowUtcString: () => 'Mon, 14 Jul 2026 22:00:00 GMT'},
    idGenerator: {generate: () => `gen-${++counter}`},
  };
}

const folder: BookmarkFolder = {
  id: 'f1',
  title: 'My Uniques',
  version: '1',
  icon: 'chaos',
  archivedAt: null,
};
const bookmarks: Bookmark[] = [
  {
    id: 'a',
    title: 'Headhunter',
    location: {version: '1', type: 'search', slug: 'aaa'},
    completedAt: null,
  },
  {
    id: 'b',
    title: 'Mageblood',
    location: {version: '1', type: 'search', slug: 'bbb'},
    completedAt: null,
  },
];

describe('folder transfer use cases', () => {
  it('exports a folder into a string that round-trips through the codec', async () => {
    const repo = new InMemoryBookmarksRepository({
      folders: [folder],
      bookmarks: {f1: bookmarks},
    });

    const serialized = await exportFolder(makeDeps(repo), 'f1');
    expect(serialized).not.toBeNull();

    const decoded = deserializeFolder(serialized!);
    expect(decoded?.folder.title).toBe('My Uniques');
    expect(decoded?.bookmarks.map((b) => b.title)).toEqual([
      'Headhunter',
      'Mageblood',
    ]);
  });

  it('returns null when exporting a missing folder', async () => {
    const repo = new InMemoryBookmarksRepository();
    expect(await exportFolder(makeDeps(repo), 'nope')).toBeNull();
  });

  it('imports a folder string, recreating the folder and its bookmarks', async () => {
    const source = new InMemoryBookmarksRepository({
      folders: [folder],
      bookmarks: {f1: bookmarks},
    });
    const serialized = (await exportFolder(makeDeps(source), 'f1'))!;

    const target = new InMemoryBookmarksRepository();
    const deps = makeDeps(target);
    const created = await importFolder(deps, serialized);

    expect(created).not.toBeNull();
    expect(created!.title).toBe('My Uniques');
    expect(created!.id).toBe('gen-1'); // fresh id from the generator

    const folders = await target.findAllFolders();
    expect(folders).toHaveLength(1);
    const restored = await target.findBookmarks(created!.id);
    expect(restored.map((b) => b.title)).toEqual(['Headhunter', 'Mageblood']);
  });

  it('returns null on an invalid import string and persists nothing', async () => {
    const target = new InMemoryBookmarksRepository();
    const result = await importFolder(makeDeps(target), 'not-a-code');

    expect(result).toBeNull();
    expect(await target.findAllFolders()).toEqual([]);
  });
});
