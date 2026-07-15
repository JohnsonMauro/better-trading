// Use-case: run the pure enhancer policies over one parsed item and return the
// decorations the UI should render. No DOM here — the infra observer feeds
// `ParsedItem`s in and the UI layer turns `ItemDecorations` into elements.
//
// Only the two policies ported in Fase 2 run here (equivalent-pricing +
// maximum-sockets). The remaining enhancers are almost pure DOM and land in the
// UI layer (roadmap Fase 4).

import type {ParsedItem} from '../../domain/item-results/item';
import type {ChaosRatios} from '../../domain/pricing/chaos-ratios';
import type {PricingBadge} from '../../domain/pricing/equivalent-pricing';
import {computeEquivalentPricing} from '../../domain/pricing/equivalent-pricing';
import {maximumSocketsWarning} from '../../domain/item-results/maximum-sockets';
import type {TradeSiteVersion} from '../../domain/trade-location/trade-site-version';

export interface EnhanceContext {
  // Chaos ratios for the active league. Pass `{}` when pricing is unavailable
  // (e.g. PoE2, or no league) — the policy then yields no badges.
  readonly ratios: ChaosRatios;
  readonly version: TradeSiteVersion;
}

export interface ItemDecorations {
  readonly pricingBadges: readonly PricingBadge[];
  readonly maximumSockets: number | null;
}

export function enhanceItem(
  item: ParsedItem,
  context: EnhanceContext,
): ItemDecorations {
  return {
    pricingBadges: computePricingBadges(item, context.ratios),
    maximumSockets: maximumSocketsWarning(item, context.version),
  };
}

function computePricingBadges(
  item: ParsedItem,
  ratios: ChaosRatios,
): readonly PricingBadge[] {
  const {currencySlug, value} = item.price;
  if (currencySlug === null || value === null) return [];

  return computeEquivalentPricing({currencySlug, value}, ratios);
}
