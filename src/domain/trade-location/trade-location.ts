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

// Some URLs carry a realm segment between the type and the league — `poe2` for
// PoE2 (PC), `xbox`/`sony` for the PoE1 consoles. The legacy parser folded it
// into the league as `realm/League` (e.g. `poe2/Runes of Aldur`,
// `xbox/Legion`); we keep that shape so persisted history/bookmark leagues match
// legacy data. The game generation still comes only from the `trade`/`trade2`
// path prefix, NOT the realm. A trailing `/live` (live search) is tolerated and
// dropped — the new model tracks no live flag. See legacy `parseCurrentPath`.
//
//   /trade/search/Standard/abc123
//   /trade2/exchange/Standard
//   /trade2/search/poe2/Runes%20of%20Aldur/V5abJbpdup
//   /trade/search/xbox/Legion/abc123
const TRADE_PATH =
  /^\/trade(2)?\/(search|exchange)\/(?:(xbox|sony|poe2)\/)?([^/]+)(?:\/([^/]+))?(?:\/live)?\/?$/;

export function parseTradeLocation(url: string): TradeLocation | null {
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    return null;
  }

  const match = TRADE_PATH.exec(pathname);
  if (!match) return null;

  const [, poe2Flag, type, realm, rawLeague, rawSlug] = match;
  if (type === undefined || rawLeague === undefined) return null;

  const leagueName = decodeURIComponent(rawLeague);
  return {
    game: poe2Flag ? 'poe2' : 'poe1',
    type: type as TradeType,
    league: realm ? `${realm}/${leagueName}` : leagueName,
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
  // League may carry a realm prefix (`poe2/Runes of Aldur`, `xbox/Legion`).
  // Encode each path segment on its own so the realm slash survives.
  const encodedLeague = league.split('/').map(encodeURIComponent).join('/');
  return `${TRADE_BASE_URL}/${basePath}/${location.type}/${encodedLeague}/${location.slug}`;
}
