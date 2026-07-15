// Background service worker: proxies poe.ninja pricing requests so the content
// script sidesteps CORS. Ports extension/background.js to typed TS, preserving
// the exact `{query: 'poe-ninja', resource}` message protocol. The `resource`
// is validated against an allow-list before it is interpolated into the fetch
// URL, so the proxy channel can't be used to reach arbitrary poe.ninja paths.

import {extensionApi} from '../infrastructure/extension/extension-api';
import {poeNinjaApiUrl} from '../domain/pricing/poe-ninja-resource';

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

  const url = poeNinjaApiUrl(request.resource);
  if (url === null) {
    sendResponse(null); // resource not on the allow-list — reject
    return undefined;
  }

  void fetch(url)
    .then((response) => response.json())
    .then((payload: unknown) => sendResponse(payload))
    .catch(() => sendResponse(null));

  return true; // keep the message channel open for the async response
});
