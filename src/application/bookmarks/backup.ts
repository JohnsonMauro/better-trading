// Full-library backup: a plain-text blob of folder export strings, split into
// an active section and an archived section. Byte-compatible with the legacy
// Ember format so users can restore old backups.

import {
  deserializeFolder,
  serializeFolder,
} from '../../domain/bookmarks/folder-transfer';
import type {BookmarksDeps} from './deps';
import {createFolder, updateFolder} from './folder-use-cases';
import {saveBookmark} from './bookmark-use-cases';

const SECTION_DELIMITER = '\n--------------------\n';
const LINE_DELIMITER = '\n';

export async function generateBackup(deps: BookmarksDeps): Promise<string> {
  const folders = await deps.repository.findAllFolders();

  const active: string[] = [];
  const archived: string[] = [];
  for (const folder of folders) {
    const bookmarks = await deps.repository.findBookmarks(folder.id);
    const serialized = serializeFolder(folder, bookmarks);
    (folder.archivedAt ? archived : active).push(serialized);
  }

  return [active.join(LINE_DELIMITER), archived.join(LINE_DELIMITER)].join(
    SECTION_DELIMITER,
  );
}

// Restores folders/bookmarks from a backup blob. Returns true if anything was
// restored. Ids are regenerated; archived folders keep their archived state.
export async function restoreBackup(
  deps: BookmarksDeps,
  dataString: string,
): Promise<boolean> {
  try {
    const [activeSection = '', archivedSection = ''] =
      dataString.split(SECTION_DELIMITER);
    const restoredActive = await restoreSection(deps, activeSection, false);
    const restoredArchived = await restoreSection(deps, archivedSection, true);
    return restoredActive + restoredArchived > 0;
  } catch {
    return false;
  }
}

async function restoreSection(
  deps: BookmarksDeps,
  section: string,
  archived: boolean,
): Promise<number> {
  const serializedFolders = section.split(LINE_DELIMITER).filter(Boolean);

  let restored = 0;
  for (const serialized of serializedFolders) {
    const data = deserializeFolder(serialized);
    if (!data) continue;

    const folder = await createFolder(deps, {
      title: data.folder.title,
      version: data.folder.version,
      icon: data.folder.icon,
    });
    if (archived)
      await updateFolder(deps, {
        ...folder,
        archivedAt: deps.clock.nowUtcString(),
      });

    for (const bookmark of data.bookmarks) {
      await saveBookmark(deps, folder.id, {
        title: bookmark.title,
        location: bookmark.location,
      });
    }
    restored++;
  }

  return restored;
}
