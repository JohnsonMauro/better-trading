// Per-folder export/import use cases, built on the domain folder-transfer codec.
// Export serializes one folder + its bookmarks into the shareable "folder
// string"; import deserializes such a string and recreates the folder (with a
// fresh id) and its bookmarks. Full-library backup lives in `backup.ts`.

import {
  deserializeFolder,
  serializeFolder,
} from '../../domain/bookmarks/folder-transfer';
import type {BookmarkFolder} from '../../domain/bookmarks/bookmark-folder';
import type {BookmarksDeps} from './deps';
import {createFolder} from './folder-use-cases';
import {saveBookmark} from './bookmark-use-cases';

// Serializes the folder + its bookmarks, or returns null if the folder is gone.
export async function exportFolder(
  deps: BookmarksDeps,
  folderId: string,
): Promise<string | null> {
  const folders = await deps.repository.findAllFolders();
  const folder = folders.find((candidate) => candidate.id === folderId);
  if (!folder) return null;

  const bookmarks = await deps.repository.findBookmarks(folderId);
  return serializeFolder(folder, bookmarks);
}

// Recreates a folder from a folder string. Returns the new folder, or null when
// the string is invalid.
export async function importFolder(
  deps: BookmarksDeps,
  dataString: string,
): Promise<BookmarkFolder | null> {
  const data = deserializeFolder(dataString);
  if (!data) return null;

  const folder = await createFolder(deps, {
    title: data.folder.title,
    version: data.folder.version,
    icon: data.folder.icon,
  });

  for (const bookmark of data.bookmarks) {
    await saveBookmark(deps, folder.id, {
      title: bookmark.title,
      location: bookmark.location,
    });
  }

  return folder;
}
