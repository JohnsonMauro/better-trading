import {describe, expect, it} from 'vitest';
import {computeEquivalentPricing} from './equivalent-pricing';
import type {ChaosRatios} from './chaos-ratios';

const RATIOS: ChaosRatios = {
  'divine-orb': 200,
  'exalted-orb': 5,
  'mirror-of-kalandra': 0.001,
};

describe('computeEquivalentPricing', () => {
  it('shows chaos equivalent for a whole non-chaos price', () => {
    const badges = computeEquivalentPricing(
      {currencySlug: 'exalted-orb', value: 3},
      RATIOS,
    );
    expect(badges).toEqual([{kind: 'chaos-equivalent', chaos: 15}]);
  });

  it('adds a chaos fraction for a fractional non-chaos price', () => {
    const badges = computeEquivalentPricing(
      {currencySlug: 'exalted-orb', value: 2.5},
      RATIOS,
    );
    expect(badges).toEqual([
      {kind: 'chaos-equivalent', chaos: 13}, // round(2.5*5)
      {
        kind: 'chaos-fraction',
        whole: 2,
        wholeCurrencySlug: 'exalted-orb',
        chaosFraction: 3,
      }, // round(0.5*5)
    ]);
  });

  it('omits the fraction when the ratio is below 1 chaos', () => {
    const badges = computeEquivalentPricing(
      {currencySlug: 'mirror-of-kalandra', value: 1.5},
      RATIOS,
    );
    expect(badges).toEqual([]); // round(1.5*0.001)=0 → no badge at all
  });

  it('normalises a chaos price into divines above the threshold', () => {
    const badges = computeEquivalentPricing(
      {currencySlug: 'chaos-orb', value: 150},
      RATIOS,
    );
    expect(badges).toEqual([{kind: 'divine-equivalent', divine: 0.8}]); // round(150/200*10)/10
  });

  it('skips divine normalisation below half a divine', () => {
    const badges = computeEquivalentPricing(
      {currencySlug: 'chaos-orb', value: 50},
      RATIOS,
    );
    expect(badges).toEqual([]); // 50 < 0.5*200
  });

  it('returns nothing for an unknown currency', () => {
    expect(
      computeEquivalentPricing({currencySlug: 'unknown-orb', value: 5}, RATIOS),
    ).toEqual([]);
  });
});
