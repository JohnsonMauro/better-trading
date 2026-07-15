import {describe, expect, it} from 'vitest';
import {
  getChaosRatios,
  RATIOS_TTL_MS,
  type PricingDeps,
} from './get-chaos-ratios';
import type {ChaosRatios} from '../../domain/pricing/chaos-ratios';

const RATIOS: ChaosRatios = {'divine-orb': 200};

describe('getChaosRatios', () => {
  it('returns cached ratios without hitting the source', async () => {
    let fetched = false;
    const deps: PricingDeps = {
      source: {
        fetchChaosRatios: () => {
          fetched = true;
          return Promise.resolve({});
        },
      },
      cache: {
        read: () => Promise.resolve(RATIOS),
        write: () => Promise.resolve(),
      },
    };

    expect(await getChaosRatios(deps, 'Standard')).toBe(RATIOS);
    expect(fetched).toBe(false);
  });

  it('fetches and caches with a 1h TTL on a miss', async () => {
    let writtenTtl: number | null = null;
    let writtenLeague: string | null = null;
    const deps: PricingDeps = {
      source: {fetchChaosRatios: () => Promise.resolve(RATIOS)},
      cache: {
        read: () => Promise.resolve(null),
        write: (league, _ratios, ttlMs) => {
          writtenLeague = league;
          writtenTtl = ttlMs;
          return Promise.resolve();
        },
      },
    };

    expect(await getChaosRatios(deps, 'Settlers')).toBe(RATIOS);
    expect(writtenLeague).toBe('Settlers');
    expect(writtenTtl).toBe(RATIOS_TTL_MS);
  });
});
