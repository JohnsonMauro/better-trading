// Folder export/import codec — the shareable "folder string".
// Byte-compatible with the legacy format so strings exported by the Ember app
// still import here and vice-versa:
//   "3:" + base64(JSON({icn, tit, ver, trs:[{tit, loc:"ver:type:slug"}]}))
// Also reads the older v1 (no prefix, Latin1) and v2 (base64) formats.

import type {TradeSiteVersion} from '../trade-location/trade-site-version';
import type {SavedTradeLocation} from './bookmark';
import {isFolderIcon, type FolderIcon} from './folder-icon';
import {decodeBase64, encodeBase64} from '../shared/base64';

export interface FolderExport {
  readonly title: string;
  readonly version: TradeSiteVersion;
  readonly icon: FolderIcon | null;
}

export interface BookmarkExport {
  readonly title: string;
  readonly location: SavedTradeLocation;
}

export interface DeserializedFolder {
  readonly folder: FolderExport;
  readonly bookmarks: BookmarkExport[];
}

type ExportVersion = 1 | 2 | 3;

interface ExportPayload {
  icn: string | null;
  tit: string;
  ver?: TradeSiteVersion;
  trs: Array<{tit: string; loc: string}>;
}

const CURRENT_VERSION = 3;

export function serializeFolder(
  folder: FolderExport,
  bookmarks: readonly BookmarkExport[],
): string {
  const payload: ExportPayload = {
    icn: folder.icon,
    tit: folder.title,
    ver: folder.version,
    trs: bookmarks.map((bookmark) => ({
      tit: bookmark.title,
      loc: `${bookmark.location.version}:${bookmark.location.type}:${bookmark.location.slug}`,
    })),
  };

  return `${CURRENT_VERSION}:${encodeBase64(JSON.stringify(payload))}`;
}

export function deserializeFolder(
  serialized: string,
): DeserializedFolder | null {
  try {
    const version = parseExportVersion(serialized);
    const payload = JSON.parse(
      jsonFromExportString(version, serialized),
    ) as ExportPayload;

    const icon =
      typeof payload.icn === 'string' && isFolderIcon(payload.icn)
        ? payload.icn
        : null;
    const folderVersion: TradeSiteVersion =
      version >= 3 && payload.ver ? payload.ver : '1';

    const bookmarks = payload.trs.map((trade) => ({
      title: trade.tit,
      location: parseLoc(trade.loc, version),
    }));

    return {
      folder: {title: payload.tit, version: folderVersion, icon},
      bookmarks,
    };
  } catch {
    return null;
  }
}

function parseExportVersion(serialized: string): ExportVersion {
  if (serialized.startsWith('2:')) return 2;
  if (serialized.startsWith('3:')) return 3;
  return 1; // legacy, no version prefix
}

function jsonFromExportString(
  version: ExportVersion,
  serialized: string,
): string {
  // v2/v3 carry a "N:" prefix and are base64; v1 is raw Latin1 base64 (atob).
  return version >= 2 ? decodeBase64(serialized.slice(2)) : atob(serialized);
}

function parseLoc(loc: string, version: ExportVersion): SavedTradeLocation {
  const parts = loc.split(':');
  if (version >= 3) {
    return {
      version: (parts[0] as TradeSiteVersion) || '1',
      type: parts[1] ?? '',
      slug: parts[2] ?? '',
    };
  }
  return {version: '1', type: parts[0] ?? '', slug: parts[1] ?? ''};
}
