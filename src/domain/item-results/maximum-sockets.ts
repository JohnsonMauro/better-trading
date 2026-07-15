// Pure policy for the `maximum-sockets` enhancer: warns when a low-item-level
// armour cannot roll as many sockets as it currently shows (PoE1 only).
// Returns the max sockets the item level allows, or null when no warning fits.

import type {ItemType} from './item';
import type {TradeSiteVersion} from '../trade-location/trade-site-version';

const ILVL_THRESHOLDS = [
  {maxSockets: 2, ilvl: 1},
  {maxSockets: 3, ilvl: 24},
  {maxSockets: 4, ilvl: 34},
  {maxSockets: 5, ilvl: 49},
] as const;

export interface MaximumSocketsInput {
  socketsCount: number;
  type: ItemType;
  ilvl: number | null;
}

export function maximumSocketsWarning(
  item: MaximumSocketsInput,
  version: TradeSiteVersion,
): number | null {
  if (version !== '1') return null;

  const {ilvl} = item;
  if (ilvl === null || item.socketsCount === 0 || item.type !== 'armor')
    return null;

  const threshold = ILVL_THRESHOLDS.find((candidate) => ilvl <= candidate.ilvl);
  if (!threshold || threshold.maxSockets <= item.socketsCount) return null;

  return threshold.maxSockets;
}
