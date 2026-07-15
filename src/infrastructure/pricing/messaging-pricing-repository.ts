// PricingRepository that fetches poe.ninja data through the background worker
// (CORS workaround). Takes a `sendMessage` fn so it needs no `chrome` at import
// time and stays unit-testable. Protocol matches [[bt-message-protocol]].

import type {PricingRepository} from '../../domain/pricing/pricing-repository';
import type {
  ChaosRatios,
  PoeNinjaCurrencyPayload,
} from '../../domain/pricing/chaos-ratios';
import {parseChaosRatios} from '../../domain/pricing/chaos-ratios';

export type SendMessage = (message: unknown) => Promise<unknown>;

const CURRENCY_RESOURCE = '/data/currencyoverview?type=Currency';

export class MessagingPricingRepository implements PricingRepository {
  constructor(private readonly sendMessage: SendMessage) {}

  async fetchChaosRatios(league: string): Promise<ChaosRatios> {
    const resource = `${CURRENCY_RESOURCE}&league=${encodeURIComponent(league)}`;
    const payload = (await this.sendMessage({
      query: 'poe-ninja',
      resource,
    })) as PoeNinjaCurrencyPayload | null;

    if (!payload || !Array.isArray(payload.lines)) return {};
    return parseChaosRatios(payload);
  }
}
