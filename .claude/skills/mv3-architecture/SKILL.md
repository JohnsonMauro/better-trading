---
name: mv3-architecture
description: >-
  Manifest V3 browser-extension architecture reference (Chrome + Firefox):
  service-worker lifecycle, content-script isolation & injection, message
  passing, offscreen documents, storage areas, cross-browser strategy,
  build/bundler stacks, DDD/ports-and-adapters layering, injected-UI/Shadow-DOM,
  and testing. Load when designing or reviewing extension structure, the
  background worker, content scripts, messaging, the manifest, or the build.
---

# MV3 Architecture Reference

Manifest V3 is the baseline everywhere (Chrome/Edge dropped MV2; Firefox &
Safari support MV3 with divergences flagged below). Design for a background
context that is **repeatedly killed and restarted**, and keep business logic
free of `chrome.*` so it stays testable.

> **This repo:** already applies the recommended shape — DDD layers
> (`src/domain` → `application` → `infrastructure` → composition roots), esbuild
> per-entry IIFE bundles, native Web Components in Shadow DOM, a single
> `extensionApi` accessor. Use this doc to validate/extend, not to re-decide the
> stack.

## 1. Service-worker lifecycle (Chrome background)

Ephemeral, event-driven, stateless. Chrome terminates it:
- after **~30 s of inactivity** (any event/API call resets the timer),
- when one handler runs **> 5 min**,
- when a `fetch()` takes **> 30 s** to start responding.

Long-lived natives that keep it alive: `runtime.connect` ports (Chrome 114+),
WebSocket traffic (116+), offscreen-document messages (109+), native messaging.

**Rules that follow directly:**
1. **Register every event listener synchronously at top level.** A woken worker
   only receives the event if the listener existed in the first event-loop turn.
   Listeners added after `await` / inside async init miss the wake event — the
   #1 MV3 bug.
2. **No state in globals** — they vanish on termination. Persist to
   `chrome.storage` (JSON), IndexedDB (structured), CacheStorage (Req/Res).
   `localStorage` doesn't exist in a worker.
3. **Idempotent, re-entrant handlers** — assume a cold start on every event.
4. **`chrome.alarms` (min ~30 s), not `setTimeout`/`setInterval`** for anything
   beyond the current lifetime — timers die on suspend.

**Antipattern — keepalive:** pinging an API on a timer purely to defeat the idle
timer is discouraged and fragile. Use alarms (scheduling), storage (state),
offscreen docs (persistent DOM/audio), or real ports (ongoing streams) instead.

Docs: developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle

## 2. Content scripts

**Isolated vs MAIN world.** Content scripts run in an **isolated world** by
default — share the page DOM, not its JS. This is the security boundary; keep
it. **MAIN world** shares the page's JS (needed to patch `window.fetch`, read
framework internals) but: `chrome.*` is unavailable there, and the page can
read/tamper your code. Bridge MAIN↔ISOLATED via `window.postMessage` (origin-
check!) and treat MAIN-world code as untrusted.

**`run_at` timing:** `document_start` (before DOM — early interception/CSS, runs
on the critical path, use sparingly), `document_end` (after DOM, before
subresources), `document_idle` (**default, preferred** — optimized for load).

**Injection methods:** static (`content_scripts` in manifest),
programmatic (`chrome.scripting.executeScript` / `registerContentScripts`,
supports `world: 'MAIN'|'ISOLATED'`), and `chrome.userScripts` (only for
user-script managers running review-time-unknown code — not general injection).

## 3. Message passing

- **One-time:** `runtime.sendMessage` / `tabs.sendMessage`. Simple req/response;
  returns a Promise (Chrome 121+) or takes a callback.
- **Long-lived:** `runtime.connect` named ports. Streams/stateful sessions;
  holds the worker alive for the port's duration (114+).

**Gotchas:**
- Async response from `onMessage`: `return true` to keep the channel open, then
  call `sendResponse` later. An `async` listener returns a promise implicitly —
  with multiple listeners this can send `null` prematurely. (Chrome 148+ allows
  returning a promise directly.)
- `onDisconnect` may fire more than once.
- Pages can't be messaged *by* the extension via this API. For page→extension,
  declare `externally_connectable: {matches:[...]}` and use `onMessageExternal`.
- **Content scripts are untrusted** — validate every payload; never eval/innerHTML it.

> **This repo** uses the one-time pattern: `{query:'poe-ninja', resource}` →
> worker fetches poe.ninja → JSON. Worker validates shape and `return true`s.
> See `[[bt-message-protocol]]`, `service-worker.ts`, `messaging.ts`.

## 4. Offscreen documents (Chrome 109+)

Workers have **no DOM**. `chrome.offscreen` opens one hidden document with a
declared reason (`DOM_PARSER`, `DOM_SCRAPING`, `AUDIO_PLAYBACK`, `CLIPBOARD`,
`BLOBS`, `IFRAME_SCRIPTING`, `WEB_RTC`…). Only **one** at a time; talks back via
`runtime` messaging; create lazily, close when done. Firefox has no
`chrome.offscreen` (it allows DOM in its event page).

## 5. Storage areas

| Area | Persistence | Limit | Use for |
|---|---|---|---|
| `local` | disk, until uninstall | ~10 MB | durable data (**not encrypted**) |
| `session` | **in-memory**, cleared on browser close | ~10 MB | tokens/secrets/hot cache; hidden from content scripts by default |
| `sync` | synced across browsers | ~100 KB total, 8 KB/item, throttled | small user prefs only |

Prefer `chrome.storage` over `localStorage` (absent in workers). Use
`storage.onChanged` as the cross-context state-sync mechanism.

> **This repo** wraps `storage.local` in a typed `ExtensionStorage` with a
> `{value, expiresAt}` TTL envelope + lowercased keys and `--<league>` suffixes,
> preserving the legacy on-disk format. Don't change the envelope casually.

## 6. Cross-browser strategy

**Background model — the core divergence:**
- Chrome/Edge: `background.service_worker` (single file).
- Firefox: non-persistent **event page** via `background.scripts` (106+);
  service-worker support is rolling out but event pages are the reliable path.
- Portable manifest: declare **both** keys; each browser ignores the other
  (Chrome 121+/Firefox 121+). Write for Chrome's stricter model (top-level
  listeners, no globals) and Firefox works too.

**Other differences:** Chrome MV3 removed blocking `webRequest` →
`declarativeNetRequest`; **Firefox keeps blocking `webRequest`**. Firefox needs
`browser_specific_settings.gecko` (id, `strict_min_version`). Namespace:
Firefox exposes Promise-based `browser.*`; Chrome 121+ `chrome.*` also returns
Promises. **`webextension-polyfill`** unifies to `browser.*` (no-op on Firefox)
— less needed post-121 but still normalizes edges.

**Safari:** requires a native container app; convert with
`xcrun safari-web-extension-converter`; expect API gaps. **Edge:** Chromium —
Chrome MV3 runs unchanged; new store submissions must be MV3.

> **This repo** resolves `browser`/`chrome` in one accessor
> (`extension-api.ts`) and emits per-target manifests (`scripts/manifest.mjs`)
> including the Firefox `gecko` block.

## 7. Build / bundler stacks

Greenfield consensus (2025–26): **WXT** (Vite-based, framework-agnostic,
per-browser manifest, HMR, storage/messaging/UI wrappers). **CRXJS**
(`@crxjs/vite-plugin`) = thin Vite plugin, best content-script HMR. **Plain
esbuild** = tiny extensions, max control, DIY manifest/reload. **Plasmo** =
maintenance risk, avoid for new work.

> **This repo** uses **plain esbuild** (`scripts/build.mjs`): per-entry IIFE
> (`format:'iife'` — MV3 content scripts are classic scripts), `minify` in prod,
> inline sourcemaps in watch, custom manifest + static-asset copy. Appropriate
> for its size; no need to adopt a framework. HMR/live-reload is manual (reload
> the unpacked extension).

## 8. Code organization (ports & adapters / DDD)

Winning pattern: **hexagonal layering** keeping business logic free of `chrome.*`.
- **domain/core** — pure logic + models, zero `chrome.*`/DOM, Node-testable.
- **application/use-cases** — orchestrates domain via **ports** (`StoragePort`,
  `MessagingPort`, repositories).
- **infrastructure/adapters** — wrap `chrome.storage`/`runtime`/`tabs`/`fetch`,
  IndexedDB, page DOM. Swap for in-memory fakes in tests.
- **presentation/UI** — popup/options/side-panel + injected content-script UI.

Context boundaries: **worker** = coordinator (network, alarms, cross-tab state,
DNR, offscreen) no UI; **content script** = thin page bridge (scrape/inject,
delegate logic via messaging), defensive against the untrusted page; **UI** =
presentation, reads/writes via storage + messaging.

State: treat `chrome.storage` (+ `onChanged`) as the single source of truth
across contexts; derive UI state from it rather than duplicating.

> **This repo** implements exactly this, with the dependency direction enforced
> by eslint layer zones and DI wired by hand in `content-script/main.ts`.

## 9. UI approaches

Surfaces: **popup** (transient), **options** (settings), **side panel**
(`chrome.sidePanel` 114+ — persistent, resizable, survives navigation; Firefox
uses `sidebar_action`), **injected in-page UI**.

**Injected UI → Shadow DOM.** Attach a shadow root and render inside it: CSS
isolation both ways; inject styles *inside* the root (a page `<link>` won't
reach in). **Events are NOT auto-isolated** — key/scroll/pointer still bubble to
the page unless stopped. Frameworks: Web Components/vanilla = lightest, best
isolation, tiny bundle (ideal for content-script widgets); React/Svelte/Vue/Solid
fine for popup/options/side-panel — keep heavy frameworks out of content scripts.

> **This repo** uses native Web Components (`BtElement`) with open Shadow DOM +
> injected design tokens — the recommended lightweight path.

## 10. Testing

- **Unit:** Vitest/Jest + happy-dom/jsdom. Mock `chrome.*` with
  `vitest-chrome`/`jest-chrome`/`sinon-chrome`, or mock `webextension-polyfill`.
  Best: unit-test domain/application against **in-memory fakes**; reserve
  `chrome.*` mocking for the thin infrastructure layer.
- **E2E (Playwright):** load the unpacked build via
  `chromium.launchPersistentContext(userDataDir, {args:['--disable-extensions-except=<abs>','--load-extension=<abs>']})`
  (extensions can't load in ephemeral contexts). Discover the extension id from
  the service-worker URL (`context.serviceWorkers()` / `waitForEvent`). Wake a
  suspended worker before asserting. Serve static host-page fixtures for
  deterministic scraping tests.

> **This repo** uses Vitest + happy-dom with colocated `*.test.ts`, in-memory
> fakes (`fake-storage-area`, `in-memory-bookmarks-repository`), and DOM fixtures
> under `infrastructure/trade-site/__fixtures__/`. E2E not yet set up — Playwright
> persistent-context is the path if added.

## Antipattern quick list

Late/async listener registration · globals for worker state · keepalive pings ·
`setTimeout` for long delays in the worker · `async onMessage` without
`return true` · assuming one `onDisconnect` · MAIN-world code expecting
`chrome.runtime` · confidential data in `storage.local`/`sync` · Chrome-only
background (Firefox needs `background.scripts`) · page-level `<link>` to style
shadow UI · shipping React into content scripts · hardcoded extension id in E2E.

## Sources

- Chrome — SW lifecycle: https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle
- Chrome — content scripts: https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts
- Chrome — messaging: https://developer.chrome.com/docs/extensions/develop/concepts/messaging
- Chrome — offscreen: https://developer.chrome.com/docs/extensions/reference/api/offscreen
- Chrome — storage: https://developer.chrome.com/docs/extensions/reference/api/storage
- Chrome — sidePanel: https://developer.chrome.com/docs/extensions/reference/api/sidePanel
- Chrome — unit testing: https://developer.chrome.com/docs/extensions/how-to/test/unit-testing
- MDN — background/manifest: https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background
- MDN — cross-browser build: https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Build_a_cross_browser_extension
- Firefox — MV3 migration: https://extensionworkshop.com/documentation/develop/manifest-v3-migration-guide/
- webextension-polyfill: https://github.com/mozilla/webextension-polyfill
- Apple — Safari conversion: https://developer.apple.com/documentation/safariservices/converting-a-safari-app-extension-to-a-safari-web-extension
- WXT compare: https://wxt.dev/guide/resources/compare · CRXJS: https://crxjs.dev/
- Playwright — Chrome extensions: https://playwright.dev/docs/chrome-extensions
