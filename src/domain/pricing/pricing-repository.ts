// Ports for pricing. The source hits poe.ninja (via the background worker); the
// cache persists ratios with a TTL. Both are implemented in infrastructure.

import type {ChaosRatios} from './chaos-ratios';

export interface PricingRepository {
  fetchChaosRatios(league: string): Promise<ChaosRatios>;
}

export interface RatiosCache {
  read(league: string): Promise<ChaosRatios | null>;
  write(league: string, ratios: ChaosRatios, ttlMs: number): Promise<void>;
}
