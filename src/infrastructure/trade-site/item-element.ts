// DOM adapter: parses a single trade-result row (`.resultset > div.row`) into
// the domain's `ParsedItem`. This is the ONLY place that knows the trade
// site's result markup — the CSS selectors and the icon-path → item-type map
// live here so the pure enhancer policies never touch the DOM.
//
// Ported from the legacy `item-results/item-element.ts` service. Two selectors
// were realigned with the real site markup captured in `__fixtures__/`: the
// item level is read from `[data-field="ilvl"]` (the legacy `.itemLevel` class
// no longer exists on the page), and price parsing guards against `NaN`.

import type {ItemType, ParsedItem} from '../../domain/item-results/item';
import {slugify} from '../../domain/shared/slugify';

// Icon CDN path fragment → item type. Patterns are disjoint, so order is
// irrelevant; the first match wins.
const ICON_PATH_TYPES: ReadonlyArray<readonly [RegExp, ItemType]> = [
  [/\/BodyArmours\//, 'armor'],
  [/\/Helmets\//, 'helmet'],
  [/\/Gloves\//, 'glove'],
  [/\/Boots\//, 'boot'],
  [/\/Belts\//, 'belt'],
  [/\/Amulets\//, 'amulet'],
  [/\/Rings\//, 'ring'],
  [/\/Shields\//, 'shield'],
  [/\/OneHandWeapons\//, 'one-hand-weapon'],
  [/\/TwoHandWeapons\//, 'two-hand-weapon'],
];

export function parseItemElement(element: Element): ParsedItem {
  return {
    price: {
      currencySlug: parsePriceCurrencySlug(element),
      value: parsePriceValue(element),
    },
    socketsCount: parseSocketsCount(element),
    type: parseType(element),
    ilvl: parseIlvl(element),
    seller: {
      accountName: parseSellerAccountName(element),
      characterName: parseSellerCharacterName(element),
    },
  };
}

function parsePriceCurrencySlug(element: Element): string | null {
  const currencyName = element.querySelector(
    '[data-field="price"] .currency-text span',
  );
  const text = currencyName?.textContent;
  if (!text) return null;

  return slugify(text);
}

function parsePriceValue(element: Element): number | null {
  const currencyValue = element.querySelector(
    '[data-field="price"] > br + span',
  );
  const text = currencyValue?.textContent;
  if (!text) return null;

  const value = Number.parseFloat(text);
  return Number.isNaN(value) ? null : value;
}

function parseSocketsCount(element: Element): number {
  return element.querySelectorAll('.sockets .socket').length;
}

function parseType(element: Element): ItemType {
  const icon = element.querySelector<HTMLImageElement>('.icon img');
  if (!icon) return 'unknown';

  const {src} = icon;
  for (const [pattern, type] of ICON_PATH_TYPES) {
    if (pattern.test(src)) return type;
  }

  return 'unknown';
}

function parseIlvl(element: Element): number | null {
  const ilvl = element.querySelector('[data-field="ilvl"]');
  const match = ilvl?.textContent?.match(/(\d+)/);
  if (!match) return null;

  return Number.parseInt(match[0], 10);
}

function parseSellerAccountName(element: Element): string | null {
  const pmButton = element.querySelector<HTMLAnchorElement>('a.pm-btn');
  const match = pmButton?.href.match(/compose\?to=(.+)$/);
  if (!match || match[1] === undefined) return null;

  return match[1];
}

function parseSellerCharacterName(element: Element): string | null {
  const characterName = element.querySelector('.character-name');
  const match = characterName?.textContent?.match(/IGN: (.+)/);
  if (!match || match[1] === undefined) return null;

  return match[1];
}
