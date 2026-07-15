import {beforeEach, describe, expect, it} from 'vitest';
import {
  createFolder,
  deleteFolder,
  reorderFolders,
  toggleFolderArchive,
  updateFolder,
} from './folder-use-cases';
import {InMemoryBookmarksRepository} from './in-memory-bookmarks-repository';
import {
  renameFolder,
  createFolder as makeFolder,
} from '../../domain/bookmarks/bookmark-folder';
import type {BookmarksDeps} from './deps';

const FIXED_TIME = 'Mon, 14 Jul 2026 22:00:00 GMT';

function makeDeps(repository: InMemoryBookmarksRepository): BookmarksDeps {
  let counter = 0;
  return {
    repository,
    clock: {nowUtcString: () => FIXED_TIME},
    idGenerator: {generate: () => `id-${++counter}`},
  };
}

describe('folder use-cases', () => {
  let repo: InMemoryBookmarksRepository;
  let deps: BookmarksDeps;

  beforeEach(() => {
    repo = new InMemoryBookmarksRepository();
    deps = makeDeps(repo);
  });

  it('creates a folder with a generated id and appends it', async () => {
    const folder = await createFolder(deps, {title: 'Leveling', version: '1'});

    expect(folder.id).toBe('id-1');
    expect(await repo.findAllFolders()).toEqual([folder]);
  });

  it('updates an existing folder in place', async () => {
    const folder = await createFolder(deps, {title: 'old', version: '1'});
    await updateFolder(deps, renameFolder(folder, 'new'));

    const [stored] = await repo.findAllFolders();
    expect(stored?.title).toBe('new');
  });

  it('deletes a folder and its bookmarks', async () => {
    const folder = await createFolder(deps, {title: 'x', version: '1'});
    await repo.saveBookmarks(folder.id, [
      {
        id: 'b1',
        title: 't',
        location: {version: '1', type: 's', slug: 'z'},
        completedAt: null,
      },
    ]);

    await deleteFolder(deps, folder.id);

    expect(await repo.findAllFolders()).toEqual([]);
    expect(await repo.findBookmarks(folder.id)).toEqual([]);
  });

  it('reorders folders by id', async () => {
    const a = await createFolder(deps, {title: 'a', version: '1'});
    const b = await createFolder(deps, {title: 'b', version: '1'});

    await reorderFolders(deps, [b.id, a.id]);

    expect((await repo.findAllFolders()).map((f) => f.id)).toEqual([
      b.id,
      a.id,
    ]);
  });

  it('archives with a timestamp and moves the folder to the end', async () => {
    const a = await createFolder(deps, {title: 'a', version: '1'});
    const b = await createFolder(deps, {title: 'b', version: '1'});

    const archived = await toggleFolderArchive(deps, a.id);

    expect(archived?.archivedAt).toBe(FIXED_TIME);
    expect((await repo.findAllFolders()).map((f) => f.id)).toEqual([
      b.id,
      a.id,
    ]);
  });

  it('unarchives on the second toggle', async () => {
    const seeded = makeFolder({id: 'f1', title: 'a', version: '1'});
    repo = new InMemoryBookmarksRepository({
      folders: [{...seeded, archivedAt: FIXED_TIME}],
    });
    deps = makeDeps(repo);

    const result = await toggleFolderArchive(deps, 'f1');
    expect(result?.archivedAt).toBeNull();
  });

  it('returns null when archiving a missing folder', async () => {
    expect(await toggleFolderArchive(deps, 'nope')).toBeNull();
  });
});
