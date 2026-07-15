// Bookmark folder use-cases: orchestrate the domain over the repository/ports.
// Each takes explicit deps so they stay unit-testable with an in-memory repo.

import {
  createFolder as createFolderEntity,
  toggleArchive,
  type BookmarkFolder,
} from '../../domain/bookmarks/bookmark-folder';
import type {FolderIcon} from '../../domain/bookmarks/folder-icon';
import type {TradeSiteVersion} from '../../domain/trade-location/trade-site-version';
import type {BookmarksDeps} from './deps';
import {reorderById} from '../shared/reorder';

export interface NewFolderParams {
  title: string;
  version: TradeSiteVersion;
  icon?: FolderIcon | null;
}

export async function createFolder(
  deps: BookmarksDeps,
  params: NewFolderParams,
): Promise<BookmarkFolder> {
  const folder = createFolderEntity({
    id: deps.idGenerator.generate(),
    title: params.title,
    version: params.version,
    icon: params.icon ?? null,
  });

  const folders = await deps.repository.findAllFolders();
  await deps.repository.saveAllFolders([...folders, folder]);
  return folder;
}

// Persists edits to an existing folder (rename / re-icon done via domain ops).
export async function updateFolder(
  deps: BookmarksDeps,
  folder: BookmarkFolder,
): Promise<void> {
  const folders = await deps.repository.findAllFolders();
  await deps.repository.saveAllFolders(
    folders.map((existing) => (existing.id === folder.id ? folder : existing)),
  );
}

export async function deleteFolder(
  deps: BookmarksDeps,
  folderId: string,
): Promise<void> {
  await deps.repository.deleteFolder(folderId);
}

export async function reorderFolders(
  deps: BookmarksDeps,
  orderedFolderIds: readonly string[],
): Promise<void> {
  const folders = await deps.repository.findAllFolders();
  await deps.repository.saveAllFolders(reorderById(folders, orderedFolderIds));
}

// Toggles archive state and moves the folder to the end of the list, matching
// the legacy `moveToEnd` behaviour. Returns null if the folder is gone.
export async function toggleFolderArchive(
  deps: BookmarksDeps,
  folderId: string,
): Promise<BookmarkFolder | null> {
  const folders = await deps.repository.findAllFolders();
  const target = folders.find((folder) => folder.id === folderId);
  if (!target) return null;

  const toggled = toggleArchive(target, deps.clock);
  const others = folders.filter((folder) => folder.id !== folderId);
  await deps.repository.saveAllFolders([...others, toggled]);
  return toggled;
}
