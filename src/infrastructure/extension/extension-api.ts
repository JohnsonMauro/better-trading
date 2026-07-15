// Cross-browser WebExtension API accessor.
// Firefox exposes `browser`, Chrome/Edge expose `chrome`; both implement the
// same MV3 surface we rely on. This is the single place that resolves it.

declare const browser: typeof chrome | undefined;

function resolveExtensionApi(): typeof chrome {
  if (typeof browser !== 'undefined') return browser;
  if (typeof chrome !== 'undefined') return chrome;
  throw new Error(
    'Extension API not found: both `browser` and `chrome` are undefined.',
  );
}

export const extensionApi: typeof chrome = resolveExtensionApi();
