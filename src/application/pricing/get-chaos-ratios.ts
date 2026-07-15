// Use-case: get chaos ratios for a league, cache-first with a 1h TTL.
// Mirrors the legacy PoeNinja.fetchChaosRatiosFor caching behaviour.

import type {ChaosRatios} from '../../domain/pricing/chaos-ratios';
import type {
  PricingRepository,
  RatiosCache,
} from '../../domain/pricing/pricing-repository';

export const RATIOS_TTL_MS = 3_600_000; // 1 hour

export interface PricingDeps {
  readonly source: PricingRepository;
  readonly cache: RatiosCache;
}

export async function getChaosRatios(
  deps: PricingDeps,
  league: string,
): Promise<ChaosRatios> {
  const cached = await deps.cache.read(league);
  if (cached) return cached;

  const ratios = await deps.source.fetchChaosRatios(league);
  await deps.cache.write(league, ratios, RATIOS_TTL_MS);
  return ratios;
}
