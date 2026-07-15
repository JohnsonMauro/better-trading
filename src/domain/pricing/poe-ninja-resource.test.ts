import {describe, expect, it} from 'vitest';
import {isAllowedPoeNinjaResource, poeNinjaApiUrl} from './poe-ninja-resource';

describe('poe.ninja resource allow-list', () => {
  it('accepts the currency overview the app actually uses', () => {
    const resource = '/data/currencyoverview?type=Currency&league=Standard';
    expect(isAllowedPoeNinjaResource(resource)).toBe(true);
    expect(poeNinjaApiUrl(resource)).toBe(`https://poe.ninja/api${resource}`);
  });

  it('accepts an item overview and a percent-encoded league', () => {
    expect(
      isAllowedPoeNinjaResource(
        '/data/itemoverview?type=UniqueWeapon&league=Hardcore%20SSF',
      ),
    ).toBe(true);
  });

  it('accepts every char encodeURIComponent can emit in a league', () => {
    // encodeURIComponent("A z0 -_.!~*'()") keeps the unreserved set verbatim.
    const league = encodeURIComponent("Event (1) !~*'-_.");
    expect(
      isAllowedPoeNinjaResource(
        `/data/currencyoverview?type=Currency&league=${league}`,
      ),
    ).toBe(true);
  });

  it('accepts the type without a league', () => {
    expect(
      isAllowedPoeNinjaResource('/data/currencyoverview?type=Currency'),
    ).toBe(true);
  });

  it.each([
    '/data/../../etc/passwd',
    '/data/currencyoverview?type=Currency&league=a&callback=evil',
    '/data/currencyoverview?type=Currency\nX-Injected: 1',
    '/other/currencyoverview?type=Currency',
    'data/currencyoverview?type=Currency',
    '/data/currencyoverview?type=Currency&league=a/b',
    '//evil.com/data/currencyoverview?type=Currency',
    '/data/currencyoverview?type=Currency&league=a@b',
  ])('rejects malformed or out-of-scope resource: %s', (resource) => {
    expect(isAllowedPoeNinjaResource(resource)).toBe(false);
    expect(poeNinjaApiUrl(resource)).toBeNull();
  });
});
