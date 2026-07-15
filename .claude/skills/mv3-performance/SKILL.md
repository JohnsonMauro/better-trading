---
name: mv3-performance
description: >-
  Manifest V3 browser-extension performance reference (Chrome + Firefox):
  service-worker cold-start & lazy init, chrome.storage batching/caching,
  content-script main-thread impact, MutationObserver discipline, layout
  thrashing, IntersectionObserver, bundle size & code-splitting, memory teardown
  (observers/listeners/detached DOM), network caching/debounce, and profiling.
  Load when writing/reviewing content-script DOM work, the background worker,
  storage access, bundle config, or diagnosing jank/leaks/slow startup.
---

# MV3 Performance Reference

MV3's ephemeral worker changed the calculus: the biggest wins come from
designing for a process that is repeatedly killed/restarted, and from keeping
content scripts nearly invisible to the host page's main thread.

> **This repo:** content-script bundle is separate, framework-free, minified;
> pricing is cached with a TTL; trade-site DOM is observed via observers in
> `infrastructure/trade-site/`. Use this doc to keep those tight.

## 1. Service-worker performance

**Lifecycle costs** (see also `mv3-architecture`): terminates after ~30 s idle,
handler cap 5 min, `fetch` must start < 30 s. Every restart pays a **cold start**
— the script is re-parsed and all top-level code re-runs.

- **Register listeners synchronously at top level**; if the listener isn't
  attached in the first event-loop turn, a wake event is missed.
- **Minimize top-level work.** Only listener registration + cheap constants at
  module scope. Defer config parsing, big data structures, DB opens into the
  handler, lazily + memoized:
  ```js
  let configPromise;
  const getConfig = () => (configPromise ??= chrome.storage.local.get('config').then(r => r.config));
  ```
- **Persist state**, never trust globals to survive; keep hot ephemeral state in
  `storage.session`.
- **No keepalive hacks** — defeats MV3's memory/CPU benefit and is a review risk.
  Legit lifetime extension only: real `WebSocket` (116+ resets timer), long-op
  APIs, ports for genuine streams.
- **Prefer declarative APIs** (`declarativeNetRequest`, `declarativeContent`) —
  Chrome does the work in C++ without waking your JS.

### chrome.storage efficiency
- **Batch** reads/writes — one `get`/`set` with many keys, not N round-trips
  (each is IPC + JSON serialize/parse).
- **Right area:** `local` durable (~10 MB); `session` hot/sensitive (in-memory);
  `sync` only tiny prefs (throttled: ~100 KB, 8 KB/item, 120 writes/min, 1800/hr
  — high-frequency writes throw `MAX_WRITE_OPERATIONS`).
- **Shard by key** so a small change doesn't rewrite a giant blob. Large/binary
  → **IndexedDB** (structured clone, no full-blob rewrite).
- **In-memory TTL cache** over storage for read-hot values within a worker life:
  ```js
  const cache = new Map();
  async function getCached(key, ttlMs, load) {
    const hit = cache.get(key);
    if (hit && hit.expiry > Date.now()) return hit.value;
    const value = await load();
    cache.set(key, {value, expiry: Date.now() + ttlMs});
    return value;
  }
  ```

> **This repo** already caches chaos ratios in storage with a TTL and adds a
> per-league in-memory memo in `content-script/main.ts` — the recommended
> two-tier pattern.

## 2. Content-script performance (host-page impact)

The content script shares the host main thread — every ms blocks rendering,
input, and the page's Core Web Vitals. Push heavy logic to the background.

**Injection timing:** `document_idle` (default) is load-optimized — prefer it.
`document_start` runs on the critical path; use only when you must beat the
page's scripts.

**Scope tightly:** narrow `matches` (never `<all_urls>` for a one-site feature);
prefer programmatic injection for on-demand features so nothing runs on
irrelevant pages.

### MutationObserver — #1 content-script perf/leak source
- **Smallest possible root** — never `document.body`/`documentElement` unless
  truly required.
- **Narrow config:** only the `childList`/`subtree`/`attributes` you need; use
  `attributeFilter`; skip `*OldValue` unless needed.
- **Minimal callback work** (runs synchronously) — collect records, then
  **debounce/throttle** heavier work via `requestAnimationFrame` /
  `requestIdleCallback`.
- **Guard feedback loops:** `disconnect()` before your own writes, re-`observe()`
  after (or filter your own mutations).
- **Always `disconnect()`** on teardown/`pagehide` — never doing so is the top
  leak.

```js
let pending = false;
const observer = new MutationObserver((records) => {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; process(records); });
});
observer.observe(root, {childList: true, subtree: true, attributes: true, attributeFilter: ['class','data-state']});
window.addEventListener('pagehide', () => observer.disconnect(), {once: true});
```

### Avoid forced synchronous layout (thrashing)
Reading geometry (`offsetWidth`, `getBoundingClientRect`, `getComputedStyle`,
`scrollTop`) *after* a write forces immediate re-layout. In a loop = thrashing.
**Batch all reads, then all writes**; keep forced reflow < 30 ms (16 ms frame
budget). DevTools has a "Forced reflow" insight.

```js
const width = box.offsetWidth;              // read once
requestAnimationFrame(() => { for (const p of ps) p.style.width = width + 'px'; }); // then write
```

### Batch writes & prefer observers over scroll
- Build off-document (`DocumentFragment`), insert once; schedule visual updates
  in `requestAnimationFrame`.
- Visibility/lazy work → **IntersectionObserver**, not scroll +
  `getBoundingClientRect` (which reflows the whole page).
- **Delegated listeners** (one on a stable container inspecting `event.target`)
  instead of one-per-node — fewer listeners, survives dynamic children.
- **No WebSocket/WebRTC in content scripts** — it disables the host page's
  bfcache. Move to the worker, proxy via `runtime.connect`. Use `pagehide`, not
  deprecated `unload`.

## 3. Bundle size & loading

Ship the least JS per context — content-script bytes parse on the host's
critical path; worker bytes re-parse on every cold start.
- **Per-entry bundles** (content-script / worker / popup / options) with only
  what each needs. Never leak popup/framework code into the content script.
- **Keep heavy frameworks out of content scripts** — vanilla DOM or a tiny lib
  (Preact). Rich UI → popup/side-panel/offscreen/iframe.
- **Tree-shake + minify** (ES modules, not CJS) — esbuild/Rollup/Vite do this;
  typically −50–80%.
- **Code-split** rarely-used paths with dynamic `import()`.
- **Measure:** esbuild `metafile` + bundle analyzer / `source-map-explorer`; set
  a per-surface budget.

> **This repo** builds separate minified IIFE entries via esbuild. If bundles
> grow, add `metafile` output and a size budget; dynamic-import heavy optional
> features.

## 4. Memory

Content scripts aren't auto-cleaned on navigation — leaks degrade the host page.
- **Tear down everything:** every `addEventListener`, observer, `setInterval`,
  injected node removed on teardown. Use one **`AbortController`** to drop many
  listeners:
  ```js
  const ac = new AbortController();
  el.addEventListener('click', onClick, {signal: ac.signal});
  window.addEventListener('pagehide', () => ac.abort(), {once: true});
  ```
- **Avoid detached-DOM leaks** — null out node refs after removal; find via a
  heap snapshot filtered by "Detached".
- **`WeakMap`/`WeakRef`** for element-keyed caches (auto-released with the
  element).
- **Bound caches** — TTL + max-size (LRU) or weak keys; unbounded `Map`s in a
  long-lived content script grow forever.

## 5. Network

- **Fetch cross-origin from the worker, not the content script** — content
  scripts run in the page origin and are bound by its CORS; `host_permissions`
  don't apply to them. Proxy via messaging.
- **Never pass an arbitrary URL** from content script to worker `fetch` — accept
  narrow params (an id), build the URL in the worker, HTTPS only, parse with
  `JSON.parse`/`textContent` (never `innerHTML`).
- **Debounce/batch + dedupe in-flight** (cache the Promise, not just the
  result); cache responses with a TTL; back off on 429.
- **Stale-while-revalidate:** serve cached immediately, revalidate in
  background. Use CacheStorage in the worker (survives suspension) or HTTP
  `Cache-Control`.
- **`chrome.alarms`, not `setTimeout`,** for periodic background fetches.

> **This repo** proxies poe.ninja through the worker (the correct pattern) and
> caches ratios with a TTL. Improvement: the worker interpolates the
> content-script-supplied `resource` into the poe.ninja URL — constrain it to
> known resource shapes (also a security note; see `mv3-security`).

## 6. Measurement

- **Worker:** `chrome://extensions` → "Inspect views: service worker" →
  Performance panel (cold-start/handler cost) + Memory panel Allocation
  sampling.
- **Leaks:** Performance panel Memory checkbox (HEAP graph) → heap snapshots
  (3-snapshot compare), filter "Detached"; Allocation timeline during the
  suspect action.
- **Host-page impact:** profile with the page's own DevTools Performance panel;
  "Forced reflow" insight; compare the page's LCP/INP/CLS with vs without the
  extension; Long Animation Frames (LoAF) API attributes blocking.
- **Lighthouse caveat:** it does *not* measure your extension's contexts and may
  run with extensions disabled — use it only for host-page regression, not for
  profiling extension code.

## Antipattern quick list

Keepalive · listeners after `await` · heavy top-level worker work ·
`<all_urls>`/`document_start` when unneeded · broad MutationObserver with heavy
sync callback · read→write→read layout loops · React in the content-script
bundle · WebSocket/WebRTC in content scripts · per-node listeners · never
disconnecting observers / never aborting listeners · unbounded caches · `sync`
storage for high-frequency writes · content-script cross-origin fetch expecting
`host_permissions`.

## Sources

- Chrome — SW lifecycle: https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle
- Chrome — SW basics: https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/basics
- Chrome — eyeo SW suspension testing: https://developer.chrome.com/blog/eyeos-journey-to-testing-mv3-service-worker-suspension
- Chrome — Web Store best practices: https://developer.chrome.com/docs/webstore/best-practices
- Chrome — storage: https://developer.chrome.com/docs/extensions/reference/api/storage
- Chrome — cross-origin requests: https://developer.chrome.com/docs/extensions/develop/concepts/network-requests
- web.dev — layout thrashing: https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing
- Chrome — forced reflow insight: https://developer.chrome.com/docs/performance/insights/forced-reflow
- MDN — IntersectionObserver: https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API
- web.dev — stale-while-revalidate: https://web.dev/articles/stale-while-revalidate
- Chrome DevTools — fix memory problems: https://developer.chrome.com/docs/devtools/memory-problems
- Chrome — Long Animation Frames: https://developer.chrome.com/docs/web-platform/long-animation-frames
