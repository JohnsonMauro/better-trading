// Generates a Manifest V3 object per browser target.
// Chrome/Edge use `background.service_worker`; Firefox uses `background.scripts`
// plus `browser_specific_settings.gecko` (roadmap Fase 1).

const TRADE_MATCHES = ['*://www.pathofexile.com/trade*', '*://pathofexile.com/trade*'];

// web_accessible_resources match patterns must be origin-scoped with a `/*`
// path — Chromium rejects path-specific patterns (e.g. `/trade*`) here with
// "Invalid match pattern", even though content_scripts accept them.
const WEB_ACCESSIBLE_MATCHES = [
  '*://www.pathofexile.com/*',
  '*://pathofexile.com/*',
];

export function buildManifest(target, pkg, {hasContentCss = false} = {}) {
  const contentScript = {
    matches: TRADE_MATCHES,
    js: ['content-script.js'],
    ...(hasContentCss ? {css: ['content-script.css']} : {}),
  };

  const base = {
    manifest_version: 3,
    name: pkg.manifest?.name ?? pkg.name,
    description: pkg.manifest?.description ?? '',
    version: pkg.version,
    content_scripts: [contentScript],
    permissions: ['storage'],
    host_permissions: ['*://poe.ninja/*'],
    web_accessible_resources: [
      {
        resources: ['images/bookmark-folder/*.png', 'images/logo.png'],
        matches: WEB_ACCESSIBLE_MATCHES,
      },
    ],
    icons: {16: 'icon16.png', 48: 'icon48.png', 64: 'icon64.png', 128: 'icon128.png'},
  };

  if (target === 'firefox') {
    return {
      ...base,
      background: {scripts: ['service-worker.js']},
      browser_specific_settings: {
        gecko: {id: 'better-trading@poe-world.github.io', strict_min_version: '128.0'},
      },
    };
  }

  // chrome / edge
  return {
    ...base,
    background: {service_worker: 'service-worker.js'},
  };
}
