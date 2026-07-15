// Port: persistence for bookmark folders and their trades.
// Mirrors the legacy storage layout — folders live under one key, each folder's
// trades under a per-folder key — so the storage adapter (Fase 3) can implement
// this over the existing `chrome.storage` keys with zero data migration.

import type {BookmarkFolder} from './bookmark-folder';
import type {Bookmark} from './bookmark';

export interface BookmarksRepository {
  findAllFolders(): Promise<BookmarkFolder[]>;
  saveAllFolders(folders: readonly BookmarkFolder[]): Promise<void>;

  findBookmarks(folderId: string): Promise<Bookmark[]>;
  saveBookmarks(
    folderId: string,
    bookmarks: readonly Bookmark[],
  ): Promise<void>;

  // Removes the folder from the folder list AND its per-folder trades.
  deleteFolder(folderId: string): Promise<void>;
}
