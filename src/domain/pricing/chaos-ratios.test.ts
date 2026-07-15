import {describe, expect, it} from 'vitest';
import {parseChaosRatios} from './chaos-ratios';

describe('parseChaosRatios', () => {
  it('slugifies currency names and keeps chaos equivalents', () => {
    const ratios = parseChaosRatios({
      lines: [
        {currencyTypeName: 'Divine Orb', chaosEquivalent: 200},
        {currencyTypeName: 'Orb of Alchemy', chaosEquivalent: 0.5},
      ],
    });

    expect(ratios).toEqual({'divine-orb': 200, 'orb-of-alchemy': 0.5});
  });

  it('returns an empty map for no lines', () => {
    expect(parseChaosRatios({lines: []})).toEqual({});
  });
});
