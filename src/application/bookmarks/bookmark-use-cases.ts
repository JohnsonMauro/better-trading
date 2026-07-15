// Bookmark (trade) use-cases within a folder.

import {
  createBookmark,
  toggleCompletion,
  type Bookmark,
  type SavedTradeLocation,
} from '../../domain/bookmarks/bookmark';
import type {BookmarkFolder} from '../../domain/bookmarks/bookmark-folder';
import type {BookmarksDeps} from './deps';
import {reorderById} from '../shared/reorder';

export interface SaveBookmarkParams {
  id?: string; // present = update, absent = create
  title: string;
  location: SavedTradeLocation;
}

export interface BookmarkMatch {
  folder: BookmarkFolder;
  bookmark: Bookmark;
}

export async function saveBookmark(
  deps: BookmarksDeps,
  folderId: string,
  params: SaveBookmarkParams,
): Promise<Bookmark> {
  const bookmarks = await deps.repository.findBookmarks(folderId);

  if (params.id !== undefined) {
    const existing = bookmarks.find((bookmark) => bookmark.id === params.id);
    // Editing title/location preserves completion state; completion is toggled separately.
    const updated: Bookmark = {
      id: params.id,
      title: params.title,
      location: params.location,
      completedAt: existing?.completedAt ?? null,
    };
    await deps.repository.saveBookmarks(
      folderId,
      bookmarks.map((bookmark) =>
        bookmark.id === params.id ? updated : bookmark,
      ),
    );
    return updated;
  }

  const created = createBookmark({
    id: deps.idGenerator.generate(),
    title: params.title,
    location: params.location,
  });
  await deps.repository.saveBookmarks(folderId, [...bookmarks, created]);
  return created;
}

export async function deleteBookmark(
  deps: BookmarksDeps,
  folderId: string,
  bookmarkId: string,
): Promise<void> {
  const bookmarks = await deps.repository.findBookmarks(folderId);
  await deps.repository.saveBookmarks(
    folderId,
    bookmarks.filter((bookmark) => bookmark.id !== bookmarkId),
  );
}

export async function reorderBookmarks(
  deps: BookmarksDeps,
  folderId: string,
  orderedBookmarkIds: readonly string[],
): Promise<void> {
  const bookmarks = await deps.repository.findBookmarks(folderId);
  await deps.repository.saveBookmarks(
    folderId,
    reorderById(bookmarks, orderedBookmarkIds),
  );
}

export async function toggleBookmarkCompletion(
  deps: BookmarksDeps,
  folderId: string,
  bookmarkId: string,
): Promise<Bookmark | null> {
  const bookmarks = await deps.repository.findBookmarks(folderId);
  const target = bookmarks.find((bookmark) => bookmark.id === bookmarkId);
  if (!target) return null;

  const toggled = toggleCompletion(target, deps.clock);
  await deps.repository.saveBookmarks(
    folderId,
    bookmarks.map((bookmark) =>
      bookmark.id === bookmarkId ? toggled : bookmark,
    ),
  );
  return toggled;
}

// Finds a saved bookmark matching the given location. Prefers matches in
// unarchived folders; ties broken by title for a stable result (legacy parity).
export async function findBookmarkByLocation(
  deps: BookmarksDeps,
  location: SavedTradeLocation,
): Promise<BookmarkMatch | null> {
  const folders = await deps.repository.findAllFolders();
  const perFolder = await Promise.all(
    folders.map(async (folder) => ({
      folder,
      bookmarks: await deps.repository.findBookmarks(folder.id),
    })),
  );

  const matches: BookmarkMatch[] = [];
  for (const {folder, bookmarks} of perFolder) {
    for (const bookmark of bookmarks) {
      if (
        bookmark.location.version === location.version &&
        bookmark.location.type === location.type &&
        bookmark.location.slug === location.slug
      ) {
        matches.push({folder, bookmark});
      }
    }
  }

  if (matches.length === 0) return null;

  const unarchived = matches.filter(
    (match) => match.folder.archivedAt === null,
  );
  const pool = unarchived.length > 0 ? unarchived : matches;
  pool.sort((a, b) => a.bookmark.title.localeCompare(b.bookmark.title));
  return pool[0] ?? null;
}
