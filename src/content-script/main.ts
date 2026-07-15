// Composition root for the trade-site content script.
// Fase 3/4 wire the real adapters (storage, DOM observers) and mount the UI
// here. For now it bootstraps against the current URL so the extension has a
// working, buildable entrypoint on every trade page.

import {parseTradeLocation} from '../domain/trade-location/trade-location';

function bootstrap(): void {
  const location = parseTradeLocation(window.location.href);
  document.documentElement.dataset.betterTrading = location ? 'active' : 'idle';
}

bootstrap();
