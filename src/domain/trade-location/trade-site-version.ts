// The trade site exists in two generations (PoE1 and PoE2). Persisted data
// tags every folder/trade with a `TradeSiteVersion` string ('1' | '2'); the
// URL parser speaks in `PoeGame` ('poe1' | 'poe2'). These are the same axis in
// two vocabularies — keep the mapping in one place.

import type {PoeGame} from './trade-location';

export type TradeSiteVersion = '1' | '2';

export function gameToVersion(game: PoeGame): TradeSiteVersion {
  return game === 'poe2' ? '2' : '1';
}

export function versionToGame(version: TradeSiteVersion): PoeGame {
  return version === '2' ? 'poe2' : 'poe1';
}
