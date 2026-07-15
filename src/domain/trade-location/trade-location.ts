// Value Object describing where on the trade site the user currently is.
// Pure: parses a URL string, no DOM or browser API. See roadmap Fase 2.

export type PoeGame = 'poe1' | 'poe2';
export type TradeType = 'search' | 'exchange';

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
