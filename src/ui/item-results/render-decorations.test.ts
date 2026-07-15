import {afterEach, describe, expect, it} from 'vitest';
import {renderItemDecorations} from './render-decorations';
import type {ItemDecorations} from '../../application/item-results/enhance-item';

function priceRow(): HTMLElement {
  document.body.innerHTML = `
    <div class="row">
      <div class="itemRendered"></div>
      <div class="price" data-field="price">
        <span>1.5</span><span class="currency-text currency-image"><img src="https://cdn/exalt.png" alt="exa"></span>
      </div>
    </div>`;
  return document.querySelector('.row')!;
}

const empty: ItemDecorations = {pricingBadges: [], maximumSockets: null};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('renderItemDecorations', () => {
  it('appends a chaos-equivalent badge into the price container', () => {
    const row = priceRow();
    renderItemDecorations(row, {
      ...empty,
      pricingBadges: [{kind: 'chaos-equivalent', chaos: 300}],
    });

    const badge = row.querySelector(
      '.price .bt-equivalent-pricings-equivalent',
    );
    expect(badge).not.toBeNull();
    expect(badge?.textContent).toBe('=300×');
    expect(badge?.querySelector('img')?.alt).toBe('chaos');
  });

  it('appends a divine-equivalent badge', () => {
    const row = priceRow();
    renderItemDecorations(row, {
      ...empty,
      pricingBadges: [{kind: 'divine-equivalent', divine: 2.5}],
    });

    const badge = row.querySelector('.bt-equivalent-pricings-equivalent');
    expect(badge?.textContent).toBe('=2.5×');
    expect(badge?.querySelector('img')?.alt).toBe('divine');
  });

  it('renders a fraction badge using the item currency icon plus chaos', () => {
    const row = priceRow();
    renderItemDecorations(row, {
      ...empty,
      pricingBadges: [
        {
          kind: 'chaos-fraction',
          whole: 1,
          wholeCurrencySlug: 'exalted-orb',
          chaosFraction: 75,
        },
      ],
    });

    const badge = row.querySelector('.bt-equivalent-pricings-chaos-fraction');
    expect(badge?.textContent).toBe('=1×+75×');
    const imgs = badge?.querySelectorAll('img') ?? [];
    expect(imgs[0]?.alt).toBe('exa'); // whole part uses the item's own currency
    expect(imgs[1]?.alt).toBe('chaos'); // fraction part uses chaos
  });

  it('prepends the maximum-sockets warning into the item frame', () => {
    const row = priceRow();
    renderItemDecorations(row, {...empty, maximumSockets: 3});

    const warning = row.querySelector('.itemRendered .bt-maximum-sockets');
    expect(warning?.textContent).toBe('Max. 3 sockets');
    expect(row.querySelector('.itemRendered')?.firstElementChild).toBe(warning);
  });

  it('does nothing when there are no decorations', () => {
    const row = priceRow();
    renderItemDecorations(row, empty);

    expect(row.querySelector('.bt-equivalent-pricings')).toBeNull();
    expect(row.querySelector('.bt-maximum-sockets')).toBeNull();
  });
});
