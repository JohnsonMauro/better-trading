// RatiosCache backed by ExtensionStorage. Reuses the legacy cache key so a
// warm cache from the old app is honoured after upgrade.

import type {ChaosRatios} from '../../domain/pricing/chaos-ratios';
import type {RatiosCache} from '../../domain/pricing/pricing-repository';
import type {ExtensionStorage} from '../extension/storage';

const CACHE_KEY = 'poe-ninja-chaos-ratios-cache';

export class StorageRatiosCache implements RatiosCache {
  constructor(private readonly storage: ExtensionStorage) {}

  read(league: string): Promise<ChaosRatios | null> {
    return this.storage.getValue<ChaosRatios>(CACHE_KEY, league);
  }

  async write(
    league: string,
    ratios: ChaosRatios,
    ttlMs: number,
  ): Promise<void> {
    await this.storage.setEphemeralValue(CACHE_KEY, ratios, ttlMs, league);
  }
}
