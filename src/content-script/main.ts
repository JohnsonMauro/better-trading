// Composition root for the trade-site content script. Wires the infrastructure
// adapters to the use cases and UI, then starts observing. This is the only
// layer allowed to touch every other layer (see the eslint layer zones); it
// injects dependencies by hand — no DI container.

import '../ui/styles/enhancers.css';
import '../ui/styles/layout.css';

import {extensionApi} from '../infrastructure/extension/extension-api';
import {ExtensionStorage} from '../infrastructure/extension/storage';
import type {StorageArea} from '../infrastructure/extension/storage';
import {sendRuntimeMessage} from '../infrastructure/extension/messaging';
import {MessagingPricingRepository} from '../infrastructure/pricing/messaging-pricing-repository';
import {StorageRatiosCache} from '../infrastructure/pricing/storage-ratios-cache';
import {StorageBookmarksRepository} from '../infrastructure/bookmarks/storage-bookmarks-repository';
import {StorageTradeHistory} from '../infrastructure/history/storage-trade-history';
import {systemClock} from '../infrastructure/extension/default-clock';
import {defaultIdGenerator} from '../infrastructure/extension/default-id-generator';
import {TradeLocationObserver} from '../infrastructure/trade-site/location-observer';
import {ResultObserver} from '../infrastructure/trade-site/result-observer';
import {
  recommendTitle,
  scrapeStats,
} from '../infrastructure/trade-site/search-panel-scraper';

import type {BookmarksDeps} from '../application/bookmarks/deps';
import {getChaosRatios} from '../application/pricing/get-chaos-ratios';
import type {PricingDeps} from '../application/pricing/get-chaos-ratios';
import {enhanceItem} from '../application/item-results/enhance-item';
import type {HistoryDeps} from '../application/history/history-use-cases';
import {recordVisit} from '../application/history/history-use-cases';

import {gameToVersion} from '../domain/trade-location/trade-site-version';
import {buildTradeUrl} from '../domain/trade-location/trade-location';
import type {ChaosRatios} from '../domain/pricing/chaos-ratios';
import type {SavedTradeLocation} from '../domain/bookmarks/bookmark';
import {buildStatNeedles} from '../domain/item-results/stat-filters';

import {renderItemDecorations} from '../ui/item-results/render-decorations';
import {highlightStatFilters} from '../ui/item-results/highlight-stat-filters';
import {regroupSimilar} from '../ui/item-results/regroup-similars';
import {t} from '../ui/i18n/t';
import {mountUi} from '../ui/host';
import {
  defineBookmarksView,
  BT_BOOKMARKS_TAG,
  type BookmarksView,
} from '../ui/bookmarks/bookmarks-view';
import {
  defineHistoryView,
  BT_HISTORY_TAG,
  type BtHistoryView,
} from '../ui/history/history-view';
import {
  defineChangelogBanner,
  BT_CHANGELOG_TAG,
  type BtChangelogBanner,
} from '../ui/changelog/changelog-banner';
import {currentChangelog} from '../ui/changelog/changelog-data.generated';

function bootstrap(): void {
  const storage = new ExtensionStorage(storageArea());
  const location = new TradeLocationObserver();

  wireItemEnhancement(storage, location);
  wirePanel(storage, location);

  location.connect();
  document.documentElement.dataset.betterTrading = 'active';
}

function wireItemEnhancement(
  storage: ExtensionStorage,
  location: TradeLocationObserver,
): void {
  const pricing: PricingDeps = {
    source: new MessagingPricingRepository(sendRuntimeMessage),
    cache: new StorageRatiosCache(storage),
  };

  // getChaosRatios already caches in storage with a TTL; this per-league memo
  // just avoids repeated awaits within a single enhance pass. A rejected fetch
  // resolves to empty ratios so it never poisons the memo or breaks rendering.
  const ratiosByLeague = new Map<string, Promise<ChaosRatios>>();
  const ratiosFor = (league: string): Promise<ChaosRatios> => {
    let pending = ratiosByLeague.get(league);
    if (!pending) {
      pending = getChaosRatios(pricing, league).catch((): ChaosRatios => ({}));
      ratiosByLeague.set(league, pending);
    }
    return pending;
  };

  // Stat-filter needles are derived from the current search; recompute lazily
  // and drop the cache when the location changes so a new search re-scrapes.
  let statNeedles: RegExp[] | null = null;
  location.subscribe(() => {
    statNeedles = null;
  });

  const results = new ResultObserver(async (row, item) => {
    const current = location.location;
    if (!current) return;

    const version = gameToVersion(current.game);
    const ratios = version === '1' ? await ratiosFor(current.league) : {};
    renderItemDecorations(row, enhanceItem(item, {ratios, version}));

    statNeedles ??= buildStatNeedles(scrapeStats());
    highlightStatFilters(row, statNeedles);
    regroupSimilar(row, (count) =>
      t('item-results.regroup-similars.button', {count}),
    );
  });

  results.connect();
}

function wirePanel(
  storage: ExtensionStorage,
  location: TradeLocationObserver,
): void {
  const bookmarks: BookmarksDeps = {
    repository: new StorageBookmarksRepository(storage, defaultIdGenerator),
    clock: systemClock,
    idGenerator: defaultIdGenerator,
  };

  defineBookmarksView();
  const bookmarksView = document.createElement(
    BT_BOOKMARKS_TAG,
  ) as BookmarksView;
  bookmarksView.configure({
    bookmarks,
    getCurrentLocation: () => currentSavedLocation(location),
    openLocation: (saved) => openSavedLocation(saved, location),
    defaultVersion: () =>
      location.location ? gameToVersion(location.location.game) : '1',
    iconUrl: (icon) =>
      extensionApi.runtime.getURL(`images/bookmark-folder/${icon}.png`),
  });

  const history: HistoryDeps = {
    repository: new StorageTradeHistory(storage, defaultIdGenerator),
    clock: systemClock,
    idGenerator: defaultIdGenerator,
  };

  defineHistoryView();
  const historyView = document.createElement(BT_HISTORY_TAG) as BtHistoryView;
  historyView.configure({
    history,
    openEntry: (entry) =>
      openSavedLocation(
        {version: entry.version, type: entry.type, slug: entry.slug},
        location,
        entry.league,
      ),
    now: () => Date.now(),
  });

  // Log each new search location as the user navigates, then refresh the view.
  location.subscribe(({current}) => {
    if (!current) return;
    void recordVisit(
      history,
      {
        version: gameToVersion(current.game),
        type: current.type,
        league: current.league,
        slug: current.slug ?? '',
      },
      recommendTitle(),
    ).then(() => historyView.refresh());
  });

  mountUi(
    [
      {
        id: 'bookmarks',
        labelKey: 'panel.tabs.bookmarks',
        element: bookmarksView,
      },
      {id: 'history', labelKey: 'panel.tabs.history', element: historyView},
    ],
    {banner: buildChangelogBanner(storage)},
  );
}

const DISMISSED_CHANGELOG_KEY = 'dismissed-changelog';

function buildChangelogBanner(storage: ExtensionStorage): BtChangelogBanner {
  defineChangelogBanner();
  const banner = document.createElement(BT_CHANGELOG_TAG) as BtChangelogBanner;
  void banner.configure({
    changelog: currentChangelog,
    isDismissed: async (slug) =>
      (await storage.getValue<string>(DISMISSED_CHANGELOG_KEY)) === slug,
    dismiss: (slug) => storage.setValue(DISMISSED_CHANGELOG_KEY, slug),
  });
  return banner;
}

// A saveable location needs a concrete slug (a run search), matching what the
// legacy app persisted. Exchange views without a slug are not saveable.
function currentSavedLocation(
  location: TradeLocationObserver,
): SavedTradeLocation | null {
  const current = location.location;
  if (!current || current.slug === null) return null;

  return {
    version: gameToVersion(current.game),
    type: current.type,
    slug: current.slug,
  };
}

function openSavedLocation(
  saved: SavedTradeLocation,
  location: TradeLocationObserver,
  leagueOverride?: string,
): void {
  // History entries carry their own league; saved bookmarks reuse the league
  // the user is currently browsing. Fall back to Standard when unknown.
  const league = leagueOverride ?? location.location?.league ?? 'Standard';
  window.location.href = buildTradeUrl(saved, league);
}

function storageArea(): StorageArea {
  const area = extensionApi.storage.local;
  return {
    get: (keys) => area.get(keys),
    set: (items) => area.set(items),
    remove: (keys) => area.remove(keys),
  };
}

bootstrap();
