# CLAUDE.md — Better PathOfExile Trading

Browser extension (Manifest V3) that enhances the pathofexile.com **trade** site
for Path of Exile 1 & 2: bookmarks manager, equivalent-pricing calculator
(poe.ninja), searched-mod highlighting, trade history. Chrome-first; Firefox
built from the same source.

Currently **mid-modernization**: the legacy Ember app under `app/` is being
ported to a fresh esbuild + TypeScript + Web-Components stack under `src/`.
`app/` is reference-only, eslint-ignored, and removed at cutover — never add to
it; port from it.

## Commands

```bash
pnpm dev            # esbuild watch → dist/{chrome,firefox}  (sourcemaps, no minify)
pnpm build          # one-shot production build (minified) for both targets
pnpm typecheck      # tsc --noEmit
pnpm test           # vitest run
pnpm test:watch     # vitest
pnpm test:coverage  # vitest run --coverage (domain+application, 80% gate)
pnpm lint           # eslint . && prettier --check
pnpm format         # prettier --write
pnpm clean          # rm -rf dist
```

Load the unpacked extension from `dist/chrome` (or `dist/firefox`). CI runs
lint → typecheck → test → build on every push/PR and uploads `dist/`.

Toolchain: **Node ≥24, pnpm ≥10** (`packageManager: pnpm@11.13.0`). esbuild
bundler, TypeScript (strict), Vitest + happy-dom. No framework runtime.

## Architecture — DDD / ports & adapters

Strict layering, **enforced by eslint** (`import-x/no-restricted-paths`, see
[eslint.config.js](eslint.config.js)). Dependencies point inward only:

```
domain          → imports nothing but domain          (pure: no chrome.*, no DOM)
application     → domain                               (use cases, depend on ports)
infrastructure  → domain + application                 (adapters: chrome.*, DOM, fetch)
ui / background / content-script → anything            (composition roots)
```

- **`src/domain/`** — pure business logic + models + **port interfaces**
  (`PricingRepository`, `RatiosCache`, `BookmarksRepository`, `Clock`,
  `IdGenerator`, …). Zero I/O. Fully unit-testable in Node.
- **`src/application/`** — use cases (`getChaosRatios`, `enhanceItem`,
  `recordVisit`, bookmark/folder ops). Take a `Deps` object of ports; never
  touch `chrome.*` or the DOM directly.
- **`src/infrastructure/`** — concrete adapters implementing the ports:
  `extension/` (storage, messaging, the `chrome`/`browser` accessor, clock, id),
  `pricing/`, `trade-site/` (DOM observers + scrapers), `bookmarks/`, `history/`.
- **`src/ui/`** — native **Web Components** (Shadow DOM), i18n, styles.
- **`src/content-script/main.ts`** — the **composition root**. Only place that
  wires every layer; hand-injects dependencies (no DI container).
- **`src/background/service-worker.ts`** — MV3 background worker; proxies
  poe.ninja fetches (CORS workaround).

**Rule:** to add I/O, define a port interface in `domain/`, implement it in
`infrastructure/`, and wire it in `content-script/main.ts`. Keep `chrome.*`
inside `infrastructure/extension/` — never import it in domain/application.

## MV3 conventions (this repo)

- **Cross-browser API:** access the WebExtension API only through
  [`extensionApi`](src/infrastructure/extension/extension-api.ts) — it resolves
  `browser` (Firefox) vs `chrome` (Chromium) in one place. Don't reference the
  globals elsewhere.
- **Manifest** is generated per target by
  [scripts/manifest.mjs](scripts/manifest.mjs): Chrome/Edge use
  `background.service_worker`, Firefox uses `background.scripts` +
  `browser_specific_settings.gecko`. Permissions are minimal (`storage`),
  `host_permissions` narrow (`poe.ninja` only). Keep them minimal — broadening
  triggers store-review friction and re-consent.
- **Service worker is ephemeral** (~30 s idle death). Register listeners at the
  top level, synchronously; keep no state in globals; persist to storage. No
  keepalive hacks.
- **Content-script ↔ worker message protocol** (`[[bt-message-protocol]]`):
  `{query: 'poe-ninja', resource}` → worker fetches `https://poe.ninja/api<resource>`
  → JSON back. The worker validates the message *shape*; the content script
  builds `resource` via `MessagingPricingRepository`.
- **Storage format** ([storage.ts](src/infrastructure/extension/storage.ts)):
  `{value, expiresAt}` payloads with TTL, keys lowercased + optional
  `--<league>` suffix. This mirrors the legacy on-disk layout so existing user
  data migrates loss-free — do not change it casually.
- **UI isolation:** components extend
  [`BtElement`](src/ui/components/bt-element.ts) → open Shadow DOM + injected
  design tokens, so extension CSS and trade-site CSS never leak into each other.
- **Bundles** are per-entry IIFE (content-script, service-worker), minified in
  prod. Keep the content-script bundle framework-free and small — it parses on
  the trade site's main thread.
- **Accessibility:** injected UI must be keyboard-operable and screen-reader
  labelled (WCAG 2.2). Icon-only buttons need accessible names; IDREF ARIA
  (`aria-labelledby`/`-controls`) does not cross Shadow-DOM boundaries — keep
  composites in one root, prefer `aria-label` + roving `tabindex`. Flags never
  stand alone for a language (decorative only + native-name text). See the
  `a11y-injected-ui` skill.

## Testing

- Vitest + happy-dom. Tests are **colocated**: `foo.ts` → `foo.test.ts`.
- Coverage gate is **80%** (lines/functions/branches/statements) on
  `src/domain/**` and `src/application/**` — the layers that carry logic. Keep
  those layers pure so they test without a browser.
- Test use cases against **in-memory fake adapters** (e.g.
  `in-memory-bookmarks-repository`, `fake-storage-area`); reserve `chrome.*`
  mocking for the thin infrastructure layer.
- Follow Arrange-Act-Assert; name tests by behavior.

## Coding conventions

- **Immutability** — return new objects; never mutate inputs (matches the
  domain's value-object style).
- **`import type`** for type-only imports (`verbatimModuleSyntax` +
  `consistent-type-imports` are enforced).
- Strict TS extras on: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noImplicitReturns`, `noUnusedLocals/Parameters`. Prefix intentionally-unused
  args with `_`.
- Small focused files (200–400 lines typical). Explain *why* in comments, not
  *what*.
- **Knowledgebase links:** comments use `[[wiki-link]]` to reference shared
  concepts/ports (e.g. `[[Clock]]`, `[[IdGenerator]]`, `[[bt-message-protocol]]`).
  Keep using them when a comment leans on a concept defined elsewhere.
- i18n: user-facing strings go through `t()`
  ([src/ui/i18n/](src/ui/i18n/)), keys in `locales/en.ts`.

## Security must-knows

- **Trade-site DOM is untrusted input.** Scraped strings → never `innerHTML`.
  Use `textContent` / DOM APIs; the Shadow-DOM components already avoid raw HTML
  injection — keep it that way.
- **No secrets in the bundle** — it ships public and readable. No API keys.
  poe.ninja needs none; keep it that way.
- **Message handlers** must validate payload shape (the worker does). If
  `externally_connectable` is ever added, also validate `sender.id`/`sender.origin`.
- **Dependencies** ship frozen into a signed artifact — keep the dep surface
  small, commit the lockfile, `pnpm audit` before release.

## Deep references (skills)

Load these for authoritative, cited MV3 guidance when doing non-trivial work:

- **`mv3-architecture`** — service-worker lifecycle, content scripts, messaging,
  offscreen, storage, cross-browser, build stacks, layering, UI, testing.
- **`mv3-performance`** — worker cold-start, MutationObserver discipline, layout
  thrashing, bundle size, memory teardown, network caching, profiling.
- **`mv3-security`** — least-privilege permissions, CSP / no remote code, DOM
  injection & XSS, message-passing trust boundaries, data handling, supply
  chain, store review + a pre-submission checklist.
- **`a11y-injected-ui`** — WCAG 2.2 + WAI-ARIA APG for the injected Shadow-DOM
  UI: per-component ARIA/keyboard (tabs, tree, menu button, dialog, icon
  buttons), the flags-for-languages rule, cross-root ARIA caveats, i18n+a11y,
  axe/Playwright + screen-reader testing. Load for any UI, forms, the language
  selector, or an a11y audit.
