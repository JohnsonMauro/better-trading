// Port for persisting the trade-location history list. Implemented by an
// infrastructure storage adapter; consumed by the history use cases.

import type {TradeLocationHistoryEntry} from './trade-location-history';

export interface TradeHistoryRepository {
  read(): Promise<TradeLocationHistoryEntry[]>;
  write(entries: readonly TradeLocationHistoryEntry[]): Promise<void>;
  clear(): Promise<void>;
}
