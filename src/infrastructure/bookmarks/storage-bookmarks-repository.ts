// BookmarksRepository backed by ExtensionStorage, using the exact legacy keys
// (`bookmark-folders`, `bookmark-trades--<folderId>`). Read-time mapping fills
// in defaults for pre-existing data (missing id/version/icon) — the migration
// path the legacy `migrateOldFolder`/`migrateOldTrade` handled.

import type {BookmarksRepository} from '../../domain/bookmarks/bookmarks-repository';
import type {BookmarkFolder} from '../../domain/bookmarks/bookmark-folder';
import type {
  Bookmark,
  SavedTradeLocation,
} from '../../domain/bookmarks/bookmark';
import {isFolderIcon} from '../../domain/bookmarks/folder-icon';
import type {TradeSiteVersion} from '../../domain/trade-location/trade-site-version';
import type {IdGenerator} from '../../domain/shared/id-generator';
import type {ExtensionStorage} from '../extension/storage';

const FOLDERS_KEY = 'bookmark-folders';
const TRADES_PREFIX = 'bookmark-trades';

interface PersistedFolder {
  id?: string;
  title?: string;
  version?: TradeSiteVersion;
  icon?: string | null;
  archivedAt?: string | null;
}

interface PersistedTrade {
  id?: string;
  title?: string;
  location?: {version?: TradeSiteVersion; type?: string; slug?: string};
  completedAt?: string | null;
}

export class StorageBookmarksRepository implements BookmarksRepository {
  constructor(
    private readonly storage: ExtensionStorage,
    private readonly idGenerator: IdGenerator,
  ) {}

  async findAllFolders(): Promise<BookmarkFolder[]> {
    const persisted =
      await this.storage.getValue<PersistedFolder[]>(FOLDERS_KEY);
    return (persisted ?? []).map((folder) => this.toFolder(folder));
  }

  async saveAllFolders(folders: readonly BookmarkFolder[]): Promise<void> {
    await this.storage.setValue(FOLDERS_KEY, folders);
  }

  async findBookmarks(folderId: string): Promise<Bookmark[]> {
    const persisted = await this.storage.getValue<PersistedTrade[]>(
      this.tradesKey(folderId),
    );
    return (persisted ?? []).map((trade) => this.toBookmark(trade));
  }

  async saveBookmarks(
    folderId: string,
    bookmarks: readonly Bookmark[],
  ): Promise<void> {
    await this.storage.setValue(this.tradesKey(folderId), bookmarks);
  }

  async deleteFolder(folderId: string): Promise<void> {
    const folders = await this.findAllFolders();
    await this.saveAllFolders(
      folders.filter((folder) => folder.id !== folderId),
    );
    await this.storage.deleteValue(this.tradesKey(folderId));
  }

  private tradesKey(folderId: string): string {
    return `${TRADES_PREFIX}--${folderId}`;
  }

  private toFolder(folder: PersistedFolder): BookmarkFolder {
    return {
      id: folder.id ?? this.idGenerator.generate(),
      title: folder.title ?? '',
      version: folder.version ?? '1',
      icon:
        typeof folder.icon === 'string' && isFolderIcon(folder.icon)
          ? folder.icon
          : null,
      archivedAt: folder.archivedAt ?? null,
    };
  }

  private toBookmark(trade: PersistedTrade): Bookmark {
    const location: SavedTradeLocation = {
      version: trade.location?.version ?? '1',
      type: trade.location?.type ?? '',
      slug: trade.location?.slug ?? '',
    };
    return {
      id: trade.id ?? this.idGenerator.generate(),
      title: trade.title ?? '',
      location,
      completedAt: trade.completedAt ?? null,
    };
  }
}
