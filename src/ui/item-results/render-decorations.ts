// UI layer: turns the DOM-free `ItemDecorations` (from the enhance-item use
// case) into elements inserted into a trade result row. Ports the legacy
// `equivalent-pricings` and `maximum-sockets` enhancers' DOM output — same
// classes and structure so styling carries over — but builds nodes with DOM
// APIs instead of innerHTML (no HTML injection from page-derived strings).

import type {ItemDecorations} from '../../application/item-results/enhance-item';
import type {PricingBadge} from '../../domain/pricing/equivalent-pricing';
import {t} from '../i18n/t';

const CHAOS_IMAGE_URL =
  'https://web.poecdn.com/image/Art/2DItems/Currency/CurrencyRerollRare.png';
const CHAOS_ALT = 'chaos';
const DIVINE_IMAGE_URL =
  'https://web.poecdn.com/image/Art/2DItems/Currency/CurrencyModValues.png';
const DIVINE_ALT = 'divine';

export function renderItemDecorations(
  row: HTMLElement,
  decorations: ItemDecorations,
): void {
  renderPricingBadges(row, decorations.pricingBadges);
  renderMaximumSockets(row, decorations.maximumSockets);
}

function renderPricingBadges(
  row: HTMLElement,
  badges: readonly PricingBadge[],
): void {
  if (badges.length === 0) return;

  const container = row.querySelector<HTMLElement>('.price');
  if (!container) return;

  const currencyImage = row.querySelector<HTMLImageElement>(
    '[data-field="price"] .currency-image img',
  );
  for (const badge of badges) {
    const element = buildBadge(badge, currencyImage);
    if (element) container.append(element);
  }
}

function buildBadge(
  badge: PricingBadge,
  currencyImage: HTMLImageElement | null,
): HTMLElement | null {
  switch (badge.kind) {
    case 'chaos-equivalent':
      return equivalenceBadge(badge.chaos, CHAOS_IMAGE_URL, CHAOS_ALT);
    case 'divine-equivalent':
      return equivalenceBadge(badge.divine, DIVINE_IMAGE_URL, DIVINE_ALT);
    case 'chaos-fraction':
      return currencyImage ? fractionBadge(badge, currencyImage) : null;
  }
}

function equivalenceBadge(
  value: number,
  imageUrl: string,
  imageAlt: string,
): HTMLElement {
  const inner = document.createElement('span');
  inner.append(
    equalsSpan(),
    document.createTextNode(`${value}×`),
    currencyImg(imageUrl, imageAlt),
  );

  return wrap('bt-equivalent-pricings-equivalent', inner);
}

function fractionBadge(
  badge: Extract<PricingBadge, {kind: 'chaos-fraction'}>,
  currencyImage: HTMLImageElement,
): HTMLElement {
  const inner = document.createElement('span');
  inner.append(
    equalsSpan(),
    document.createTextNode(`${badge.whole}×`),
    currencyImg(currencyImage.src, currencyImage.alt),
    document.createTextNode(`+${badge.chaosFraction}×`),
    currencyImg(CHAOS_IMAGE_URL, CHAOS_ALT),
  );

  return wrap('bt-equivalent-pricings-chaos-fraction', inner);
}

function wrap(variantClass: string, inner: HTMLElement): HTMLElement {
  const outer = document.createElement('span');
  outer.classList.add('bt-equivalent-pricings', variantClass);
  outer.append(inner);

  return outer;
}

function equalsSpan(): HTMLSpanElement {
  const equals = document.createElement('span');
  equals.className = 'bt-equivalent-pricings-equals';
  equals.textContent = '=';

  return equals;
}

function currencyImg(src: string, alt: string): HTMLImageElement {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;

  return img;
}

function renderMaximumSockets(row: HTMLElement, maximum: number | null): void {
  if (maximum === null) return;

  const frame = row.querySelector<HTMLElement>('.itemRendered');
  if (!frame) return;

  const warning = document.createElement('div');
  warning.className = 'bt-maximum-sockets';
  warning.textContent = t('item-results.maximum-sockets.warning', {maximum});
  frame.prepend(warning);
}
