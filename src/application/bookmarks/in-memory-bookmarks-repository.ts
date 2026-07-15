// In-memory BookmarksRepository — reference implementation used by tests and
// as a spec for the real storage adapter (Fase 3). Copies data in and out so
// callers can never mutate internal state.

import type {BookmarksRepository} from '../../domain/bookmarks/bookmarks-repository';
import type {BookmarkFolder} from '../../domain/bookmarks/bookmark-folder';
import type {Bookmark} from '../../domain/bookmarks/bookmark';

export class InMemoryBookmarksRepository implements BookmarksRepository {
  private folders: BookmarkFolder[];
  private readonly bookmarksByFolder = new Map<string, Bookmark[]>();

  constructor(seed?: {
    folders?: readonly BookmarkFolder[];
    bookmarks?: Record<string, readonly Bookmark[]>;
  }) {
    this.folders = seed?.folders ? [...seed.folders] : [];
    for (const [folderId, bookmarks] of Object.entries(seed?.bookmarks ?? {})) {
      this.bookmarksByFolder.set(folderId, [...bookmarks]);
    }
  }

  findAllFolders(): Promise<BookmarkFolder[]> {
    return Promise.resolve([...this.folders]);
  }

  saveAllFolders(folders: readonly BookmarkFolder[]): Promise<void> {
    this.folders = [...folders];
    return Promise.resolve();
  }

  findBookmarks(folderId: string): Promise<Bookmark[]> {
    return Promise.resolve([...(this.bookmarksByFolder.get(folderId) ?? [])]);
  }

  saveBookmarks(
    folderId: string,
    bookmarks: readonly Bookmark[],
  ): Promise<void> {
    this.bookmarksByFolder.set(folderId, [...bookmarks]);
    return Promise.resolve();
  }

  deleteFolder(folderId: string): Promise<void> {
    this.folders = this.folders.filter((folder) => folder.id !== folderId);
    this.bookmarksByFolder.delete(folderId);
    return Promise.resolve();
  }
}
