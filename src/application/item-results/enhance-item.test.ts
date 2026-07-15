import {describe, expect, it} from 'vitest';
import {enhanceItem} from './enhance-item';
import type {ParsedItem} from '../../domain/item-results/item';

const baseItem: ParsedItem = {
  price: {currencySlug: 'chaos-orb', value: 100},
  socketsCount: 0,
  type: 'ring',
  ilvl: 80,
  seller: {accountName: null, characterName: null},
};

describe('enhanceItem', () => {
  it('produces a divine-equivalent badge for a chaos-priced item', () => {
    const decorations = enhanceItem(baseItem, {
      ratios: {'divine-orb': 200},
      version: '1',
    });

    expect(decorations.pricingBadges).toEqual([
      {kind: 'divine-equivalent', divine: 0.5},
    ]);
    expect(decorations.maximumSockets).toBeNull();
  });

  it('produces no pricing badges when the price is unparsed', () => {
    const item: ParsedItem = {
      ...baseItem,
      price: {currencySlug: null, value: null},
    };

    expect(
      enhanceItem(item, {ratios: {'divine-orb': 200}, version: '1'})
        .pricingBadges,
    ).toEqual([]);
  });

  it('produces no pricing badges without ratios (e.g. PoE2)', () => {
    expect(
      enhanceItem(baseItem, {ratios: {}, version: '2'}).pricingBadges,
    ).toEqual([]);
  });

  it('warns about maximum sockets on a low-ilvl armour (PoE1 only)', () => {
    // ilvl 20 caps at 3 sockets; the item shows only 2, so the warning surfaces
    // the reachable maximum (3). PoE2 never warns.
    const armour: ParsedItem = {
      ...baseItem,
      type: 'armor',
      socketsCount: 2,
      ilvl: 20,
      price: {currencySlug: null, value: null},
    };

    expect(enhanceItem(armour, {ratios: {}, version: '1'}).maximumSockets).toBe(
      3,
    );
    expect(
      enhanceItem(armour, {ratios: {}, version: '2'}).maximumSockets,
    ).toBeNull();
  });
});
