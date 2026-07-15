// Trade-location history: the recently-visited searches list shown in the
// panel's History tab. Pure and immutable. Matches the legacy
// `TradeLocationHistoryStruct` shape and the "skip if same as the last entry,
// unshift, cap the length" behaviour of the old `maybeLogTradeLocation`.

import type {TradeSiteVersion} from './trade-site-version';

export const MAX_HISTORY_LENGTH = 50;

// The coordinates that identify a visited search (no id/title/timestamp).
export interface VisitedLocation {
  readonly version: TradeSiteVersion;
  readonly type: string;
  readonly league: string;
  readonly slug: string;
}

export interface TradeLocationHistoryEntry extends VisitedLocation {
  readonly id: string;
  readonly title: string;
  readonly createdAt: string;
}

export function sameVisited(a: VisitedLocation, b: VisitedLocation): boolean {
  return (
    a.version === b.version &&
    a.type === b.type &&
    a.league === b.league &&
    a.slug === b.slug
  );
}

// A location is loggable only once fully identified (all parts present).
export function isLoggable(
  location: Partial<VisitedLocation>,
): location is VisitedLocation {
  return Boolean(
    location.version && location.type && location.league && location.slug,
  );
}

// Prepends `entry` unless it duplicates the most recent one, then caps the list.
// Returns the same array reference-free result (never mutates the input).
export function addHistoryEntry(
  entries: readonly TradeLocationHistoryEntry[],
  entry: TradeLocationHistoryEntry,
  max: number = MAX_HISTORY_LENGTH,
): readonly TradeLocationHistoryEntry[] {
  const last = entries[0];
  if (last && sameVisited(last, entry)) return entries;

  return [entry, ...entries].slice(0, max);
}
