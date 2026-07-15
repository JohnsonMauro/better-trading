import {beforeEach, describe, expect, it} from 'vitest';
import {StorageBookmarksRepository} from './storage-bookmarks-repository';
import {ExtensionStorage} from '../extension/storage';
import {FakeStorageArea} from '../extension/fake-storage-area';
import type {IdGenerator} from '../../domain/shared/id-generator';

const idGenerator: IdGenerator = {generate: () => 'gen-id'};

describe('StorageBookmarksRepository', () => {
  let area: FakeStorageArea;
  let repo: StorageBookmarksRepository;

  beforeEach(() => {
    area = new FakeStorageArea();
    repo = new StorageBookmarksRepository(
      new ExtensionStorage(area),
      idGenerator,
    );
  });

  it('round-trips folders through the exact legacy key', async () => {
    const folder = {
      id: 'f1',
      title: 'Currency',
      version: '2' as const,
      icon: 'poe2-divine' as const,
      archivedAt: null,
    };
    await repo.saveAllFolders([folder]);

    expect(area.data.has('bookmark-folders')).toBe(true);
    expect(await repo.findAllFolders()).toEqual([folder]);
  });

  it('migrates legacy folders missing id/version/archivedAt', async () => {
    await area.set({
      'bookmark-folders': {
        value: [{title: 'Old', icon: 'chaos'}],
        expiresAt: null,
      },
    });

    expect(await repo.findAllFolders()).toEqual([
      {
        id: 'gen-id',
        title: 'Old',
        version: '1',
        icon: 'chaos',
        archivedAt: null,
      },
    ]);
  });

  it('nulls out an unknown persisted icon', async () => {
    await area.set({
      'bookmark-folders': {
        value: [{id: 'f1', title: 'X', version: '1', icon: 'bogus'}],
        expiresAt: null,
      },
    });
    expect((await repo.findAllFolders())[0]?.icon).toBeNull();
  });

  it('stores trades under the per-folder key and defaults location.version', async () => {
    await area.set({
      'bookmark-trades--f1': {
        value: [{id: 'b1', title: 'T', location: {type: 'search', slug: 'z'}}],
        expiresAt: null,
      },
    });

    expect(await repo.findBookmarks('f1')).toEqual([
      {
        id: 'b1',
        title: 'T',
        location: {version: '1', type: 'search', slug: 'z'},
        completedAt: null,
      },
    ]);
  });

  it('deletes both the folder entry and its trades', async () => {
    await repo.saveAllFolders([
      {id: 'f1', title: 'X', version: '1', icon: null, archivedAt: null},
    ]);
    await repo.saveBookmarks('f1', [
      {
        id: 'b1',
        title: 'T',
        location: {version: '1', type: 's', slug: 'z'},
        completedAt: null,
      },
    ]);

    await repo.deleteFolder('f1');

    expect(await repo.findAllFolders()).toEqual([]);
    expect(area.data.has('bookmark-trades--f1')).toBe(false);
  });
});
