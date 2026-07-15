// Trade-location history use cases: record a visit, list, and clear. The title
// is supplied by the caller (scraped from the trade page's search inputs) so
// this layer stays DOM-free.

import {
  addHistoryEntry,
  isLoggable,
  type TradeLocationHistoryEntry,
  type VisitedLocation,
} from '../../domain/trade-location/trade-location-history';
import type {TradeHistoryRepository} from '../../domain/trade-location/trade-history-repository';
import type {Clock} from '../../domain/shared/clock';
import type {IdGenerator} from '../../domain/shared/id-generator';

export interface HistoryDeps {
  readonly repository: TradeHistoryRepository;
  readonly clock: Clock;
  readonly idGenerator: IdGenerator;
}

// Records a visit unless it is incomplete or duplicates the most recent entry.
// Returns the entry that was added, or null when nothing was recorded.
export async function recordVisit(
  deps: HistoryDeps,
  location: Partial<VisitedLocation>,
  title: string,
): Promise<TradeLocationHistoryEntry | null> {
  if (!isLoggable(location)) return null;

  const entries = await deps.repository.read();
  const entry: TradeLocationHistoryEntry = {
    id: deps.idGenerator.generate(),
    title,
    createdAt: deps.clock.nowUtcString(),
    version: location.version,
    type: location.type,
    league: location.league,
    slug: location.slug,
  };

  const next = addHistoryEntry(entries, entry);
  if (next === entries) return null; // duplicate → not recorded

  await deps.repository.write(next);
  return entry;
}

export function getHistory(
  deps: HistoryDeps,
): Promise<TradeLocationHistoryEntry[]> {
  return deps.repository.read();
}

export function clearHistory(deps: HistoryDeps): Promise<void> {
  return deps.repository.clear();
}
