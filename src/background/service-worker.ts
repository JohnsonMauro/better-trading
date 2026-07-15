// Background service worker: proxies poe.ninja pricing requests so the content
// script sidesteps CORS. Ports extension/background.js to typed TS, preserving
// the exact `{query: 'poe-ninja', resource}` message protocol.

import {extensionApi} from '../infrastructure/extension/extension-api';

interface PoeNinjaRequest {
  query: 'poe-ninja';
  resource: string;
}

function isPoeNinjaRequest(value: unknown): value is PoeNinjaRequest {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    candidate.query === 'poe-ninja' && typeof candidate.resource === 'string'
  );
}

extensionApi.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (!isPoeNinjaRequest(request)) return undefined;

  void fetch(`https://poe.ninja/api${request.resource}`)
    .then((response) => response.json())
    .then((payload: unknown) => sendResponse(payload))
    .catch(() => sendResponse(null));

  return true; // keep the message channel open for the async response
});
