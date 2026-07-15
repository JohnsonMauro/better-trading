import {describe, expect, it} from 'vitest';
import {parseTradeLocation, buildTradeUrl} from './trade-location';

describe('parseTradeLocation', () => {
  it('parses a poe1 search url with a slug', () => {
    expect(
      parseTradeLocation(
        'https://www.pathofexile.com/trade/search/Standard/abc123',
      ),
    ).toEqual({
      game: 'poe1',
      type: 'search',
      league: 'Standard',
      slug: 'abc123',
    });
  });

  it('parses a poe2 exchange url without a slug', () => {
    expect(
      parseTradeLocation(
        'https://www.pathofexile.com/trade2/exchange/Standard',
      ),
    ).toEqual({
      game: 'poe2',
      type: 'exchange',
      league: 'Standard',
      slug: null,
    });
  });

  it('handles urls without the www prefix', () => {
    expect(
      parseTradeLocation('https://pathofexile.com/trade/search/Hardcore')
        ?.league,
    ).toBe('Hardcore');
  });

  it('decodes url-encoded league names', () => {
    expect(
      parseTradeLocation(
        'https://www.pathofexile.com/trade/search/Settlers%20HC/xyz',
      )?.league,
    ).toBe('Settlers HC');
  });

  it('returns null for non-trade pages', () => {
    expect(
      parseTradeLocation('https://www.pathofexile.com/account'),
    ).toBeNull();
  });

  it('returns null for malformed input', () => {
    expect(parseTradeLocation('not-a-url')).toBeNull();
  });
});

describe('buildTradeUrl', () => {
  it('builds a poe1 search url', () => {
    expect(
      buildTradeUrl({version: '1', type: 'search', slug: 'abc'}, 'Standard'),
    ).toBe('https://www.pathofexile.com/trade/search/Standard/abc');
  });

  it('builds a poe2 url and encodes the league', () => {
    expect(
      buildTradeUrl(
        {version: '2', type: 'exchange', slug: 'xyz'},
        'Settlers HC',
      ),
    ).toBe('https://www.pathofexile.com/trade2/exchange/Settlers%20HC/xyz');
  });

  it('round-trips with parseTradeLocation', () => {
    const url = buildTradeUrl(
      {version: '1', type: 'search', slug: 'abc'},
      'Standard',
    );
    expect(parseTradeLocation(url)).toEqual({
      game: 'poe1',
      type: 'search',
      league: 'Standard',
      slug: 'abc',
    });
  });
});
