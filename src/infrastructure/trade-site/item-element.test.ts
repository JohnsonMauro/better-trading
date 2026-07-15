import {describe, expect, it} from 'vitest';
import {parseItemElement} from './item-element';
import hundredChaos from './__fixtures__/hundred-chaos';
import fractionDivine from './__fixtures__/fraction-divine';
import flushDivine from './__fixtures__/flush-divine';

// The fixtures are real `.resultset > div.row` captures from the live trade
// site (ported from the legacy `tests/html-samples`).
function rowFromHtml(html: string): Element {
  const container = document.createElement('div');
  container.innerHTML = html;
  const row = container.querySelector('div.row');
  if (!row) throw new Error('fixture has no div.row');

  return row;
}

describe('parseItemElement', () => {
  it('parses an item priced in whole chaos', () => {
    const parsed = parseItemElement(rowFromHtml(hundredChaos));

    expect(parsed).toEqual({
      price: {currencySlug: 'chaos-orb', value: 100},
      socketsCount: 0,
      type: 'ring',
      ilvl: 80,
      seller: {accountName: 'foobar', characterName: 'foobar'},
    });
  });

  it('parses a fractional divine price', () => {
    const parsed = parseItemElement(rowFromHtml(fractionDivine));

    expect(parsed.price).toEqual({currencySlug: 'divine-orb', value: 1.1});
    expect(parsed.ilvl).toBe(74);
  });

  it('parses a single divine price', () => {
    const parsed = parseItemElement(rowFromHtml(flushDivine));

    expect(parsed.price).toEqual({currencySlug: 'divine-orb', value: 1});
    expect(parsed.ilvl).toBe(84);
  });

  it('maps the icon path to an item type', () => {
    const withIcon = (path: string): Element =>
      rowFromHtml(
        `<div class="row"><div class="icon"><img src="https://web.poecdn.com/image/Art/2DItems/${path}/x.png"></div></div>`,
      );

    expect(parseItemElement(withIcon('Armours/BodyArmours')).type).toBe(
      'armor',
    );
    expect(parseItemElement(withIcon('Weapons/OneHandWeapons')).type).toBe(
      'one-hand-weapon',
    );
    expect(parseItemElement(withIcon('Weapons/TwoHandWeapons')).type).toBe(
      'two-hand-weapon',
    );
    expect(parseItemElement(withIcon('Belts')).type).toBe('belt');
  });

  it('counts rendered sockets', () => {
    const row = rowFromHtml(
      '<div class="row"><div class="sockets"><span class="socket"></span><span class="socket"></span></div></div>',
    );

    expect(parseItemElement(row).socketsCount).toBe(2);
  });

  it('degrades to null/unknown when the row is empty', () => {
    const parsed = parseItemElement(rowFromHtml('<div class="row"></div>'));

    expect(parsed).toEqual({
      price: {currencySlug: null, value: null},
      socketsCount: 0,
      type: 'unknown',
      ilvl: null,
      seller: {accountName: null, characterName: null},
    });
  });
});
