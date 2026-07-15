// Bookmark entity: a saved trade search within a folder.
// Pure and immutable — every operation returns a new object. Identity (`id`)
// and timestamps are supplied by the caller via ports (see [[IdGenerator]] /
// [[Clock]]), never generated here.

import type {TradeSiteVersion} from '../trade-location/trade-site-version';
import type {Clock} from '../shared/clock';

// The persisted trade coordinates (matches legacy BookmarksTradeLocation).
export interface SavedTradeLocation {
  readonly version: TradeSiteVersion;
  readonly type: string;
  readonly slug: string;
}

export interface Bookmark {
  readonly id: string;
  readonly title: string;
  readonly location: SavedTradeLocation;
  readonly completedAt: string | null;
}

export function createBookmark(params: {
  id: string;
  title: string;
  location: SavedTradeLocation;
}): Bookmark {
  return {
    id: params.id,
    title: params.title,
    location: params.location,
    completedAt: null,
  };
}

export function renameBookmark(bookmark: Bookmark, title: string): Bookmark {
  return {...bookmark, title};
}

export function isCompleted(bookmark: Bookmark): boolean {
  return bookmark.completedAt !== null;
}

export function toggleCompletion(bookmark: Bookmark, clock: Clock): Bookmark {
  return {
    ...bookmark,
    completedAt: isCompleted(bookmark) ? null : clock.nowUtcString(),
  };
}
