// TradeHistoryRepository backed by ExtensionStorage, using the legacy
// `trade-history` key so existing history survives the upgrade. Read-time
// mapping backfills the `version` the old app added in `migrateOldHistory`, and
// a missing id (shouldn't happen) is regenerated.

import type {TradeHistoryRepository} from '../../domain/trade-location/trade-history-repository';
import type {TradeLocationHistoryEntry} from '../../domain/trade-location/trade-location-history';
import type {TradeSiteVersion} from '../../domain/trade-location/trade-site-version';
import type {IdGenerator} from '../../domain/shared/id-generator';
import type {ExtensionStorage} from '../extension/storage';

const HISTORY_KEY = 'trade-history';

interface PersistedEntry {
  id?: string;
  title?: string;
  version?: TradeSiteVersion;
  type?: string;
  league?: string;
  slug?: string;
  createdAt?: string;
}

export class StorageTradeHistory implements TradeHistoryRepository {
  constructor(
    private readonly storage: ExtensionStorage,
    private readonly idGenerator: IdGenerator,
  ) {}

  async read(): Promise<TradeLocationHistoryEntry[]> {
    const persisted =
      await this.storage.getValue<PersistedEntry[]>(HISTORY_KEY);
    return (persisted ?? []).map((entry) => this.toEntry(entry));
  }

  async write(entries: readonly TradeLocationHistoryEntry[]): Promise<void> {
    await this.storage.setValue(HISTORY_KEY, entries);
  }

  async clear(): Promise<void> {
    await this.storage.deleteValue(HISTORY_KEY);
  }

  private toEntry(entry: PersistedEntry): TradeLocationHistoryEntry {
    return {
      id: entry.id ?? this.idGenerator.generate(),
      title: entry.title ?? '',
      version: entry.version ?? '1',
      type: entry.type ?? '',
      league: entry.league ?? '',
      slug: entry.slug ?? '',
      createdAt: entry.createdAt ?? '',
    };
  }
}
