// BookmarkFolder entity (aggregate root for a group of bookmarks).
// Pure and immutable. Trades are stored separately (keyed by folder id) exactly
// as in the legacy schema, so the folder holds only its own metadata.

import type {TradeSiteVersion} from '../trade-location/trade-site-version';
import type {FolderIcon} from './folder-icon';
import type {Clock} from '../shared/clock';

export interface BookmarkFolder {
  readonly id: string;
  readonly title: string;
  readonly version: TradeSiteVersion;
  readonly icon: FolderIcon | null;
  readonly archivedAt: string | null;
}

export function createFolder(params: {
  id: string;
  title: string;
  version: TradeSiteVersion;
  icon?: FolderIcon | null;
}): BookmarkFolder {
  return {
    id: params.id,
    title: params.title,
    version: params.version,
    icon: params.icon ?? null,
    archivedAt: null,
  };
}

export function renameFolder(
  folder: BookmarkFolder,
  title: string,
): BookmarkFolder {
  return {...folder, title};
}

export function setFolderIcon(
  folder: BookmarkFolder,
  icon: FolderIcon | null,
): BookmarkFolder {
  return {...folder, icon};
}

export function isArchived(folder: BookmarkFolder): boolean {
  return folder.archivedAt !== null;
}

export function toggleArchive(
  folder: BookmarkFolder,
  clock: Clock,
): BookmarkFolder {
  return {
    ...folder,
    archivedAt: isArchived(folder) ? null : clock.nowUtcString(),
  };
}
