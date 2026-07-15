import {describe, expect, it} from 'vitest';
import {MessagingPricingRepository} from './messaging-pricing-repository';

describe('MessagingPricingRepository', () => {
  it('requests the currency overview and parses the payload', async () => {
    let sentMessage: unknown = null;
    const repo = new MessagingPricingRepository((message) => {
      sentMessage = message;
      return Promise.resolve({
        lines: [{currencyTypeName: 'Divine Orb', chaosEquivalent: 200}],
      });
    });

    const ratios = await repo.fetchChaosRatios('Standard');

    expect(sentMessage).toEqual({
      query: 'poe-ninja',
      resource: '/data/currencyoverview?type=Currency&league=Standard',
    });
    expect(ratios).toEqual({'divine-orb': 200});
  });

  it('returns empty ratios when the worker responds with null', async () => {
    const repo = new MessagingPricingRepository(() => Promise.resolve(null));
    expect(await repo.fetchChaosRatios('Standard')).toEqual({});
  });
});
