// Pure pricing policy: given an item's price and the chaos ratios, compute the
// equivalence badges to show. No DOM — the UI renders these instructions.
// Mirrors the legacy `equivalent-pricings` enhancer math exactly.

import type {ChaosRatios} from './chaos-ratios';

export const CHAOS_SLUG = 'chaos-orb';
export const DIVINE_SLUG = 'divine-orb';
const DIVINE_EQUIVALENCE_THRESHOLD = 0.5;
const DIVINE_ROUNDING = 10;

export interface ItemPrice {
  currencySlug: string;
  value: number;
}

export type PricingBadge =
  | {readonly kind: 'chaos-equivalent'; readonly chaos: number}
  | {
      readonly kind: 'chaos-fraction';
      readonly whole: number;
      readonly wholeCurrencySlug: string;
      readonly chaosFraction: number;
    }
  | {readonly kind: 'divine-equivalent'; readonly divine: number};

export function computeEquivalentPricing(
  price: ItemPrice,
  ratios: ChaosRatios,
): PricingBadge[] {
  const badges: PricingBadge[] = [];
  const chaosValue = ratios[price.currencySlug];
  const {value} = price;

  // Item priced in a non-chaos currency that poe.ninja knows about.
  if (chaosValue && value) {
    const chaos = Math.round(value * chaosValue);
    if (!chaos) return badges;
    badges.push({kind: 'chaos-equivalent', chaos});

    const whole = Math.floor(value);
    if (whole === 0 || chaosValue < 1 || whole === value) return badges;

    const chaosFraction = Math.round((value - whole) * chaosValue);
    badges.push({
      kind: 'chaos-fraction',
      whole,
      wholeCurrencySlug: price.currencySlug,
      chaosFraction,
    });
    return badges;
  }

  // Item priced in chaos → normalise into divines when it's worth enough.
  const divineValue = ratios[DIVINE_SLUG];
  if (price.currencySlug === CHAOS_SLUG && divineValue) {
    if (value < DIVINE_EQUIVALENCE_THRESHOLD * divineValue) return badges;
    const divine =
      Math.round((value / divineValue) * DIVINE_ROUNDING) / DIVINE_ROUNDING;
    badges.push({kind: 'divine-equivalent', divine});
  }

  return badges;
}
