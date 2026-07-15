// Value Object describing where on the trade site the user currently is.
// Pure: parses a URL string, no DOM or browser API. See roadmap Fase 2.

import type {TradeSiteVersion} from './trade-site-version';

export type PoeGame = 'poe1' | 'poe2';
export type TradeType = 'search' | 'exchange';

const TRADE_BASE_URL = 'https://www.pathofexile.com';

export interface TradeLocation {
  readonly game: PoeGame;
  readonly type: TradeType;
  readonly league: string;
  readonly slug: string | null;
}

// /trade/search/Standard/abc123  ·  /trade2/exchange/Standard  ·  trailing slash optional
const TRADE_PATH = /^\/trade(2)?\/(search|exchange)\/([^/]+)(?:\/([^/]+))?\/?$/;

export function parseTradeLocation(url: string): TradeLocation | null {
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    return null;
  }

  const match = TRADE_PATH.exec(pathname);
  if (!match) return null;

  const [, poe2Flag, type, rawLeague, rawSlug] = match;
  if (type === undefined || rawLeague === undefined) return null;

  return {
    game: poe2Flag ? 'poe2' : 'poe1',
    type: type as TradeType,
    league: decodeURIComponent(rawLeague),
    slug: rawSlug === undefined ? null : decodeURIComponent(rawSlug),
  };
}

// Builds the absolute trade URL for a saved search. The league is supplied by
// the caller (saved trades store only version/type/slug; the league comes from
// the user's current context), mirroring the legacy `getTradeUrl`.
export function buildTradeUrl(
  location: {version: TradeSiteVersion; type: string; slug: string},
  league: string,
): string {
  const basePath = location.version === '2' ? 'trade2' : 'trade';
  return `${TRADE_BASE_URL}/${basePath}/${location.type}/${encodeURIComponent(league)}/${location.slug}`;
}
