---
name: mv3-security
description: >-
  Manifest V3 browser-extension security reference (Chrome + Firefox):
  least-privilege permissions (activeTab, optional host perms), CSP & the ban on
  remotely hosted code, content-script isolation & DOM-injection XSS,
  message-passing trust boundaries (sender/origin validation, externally_connectable,
  postMessage), data handling (unencrypted storage, no bundled secrets), supply
  chain, and store-review triggers — with a pre-submission checklist. Load when
  touching permissions/manifest, injecting scraped/untrusted content into the
  DOM, handling messages, storing data, adding dependencies, or preparing a release.
---

# MV3 Security Reference

An extension is **privileged code running inside a hostile environment**
(arbitrary web pages). Every boundary is a trust boundary: page↔content script,
content script↔worker, extension↔other extensions/sites. Validate at each.

> **This repo (better-trading)** scrapes the official trade site → treat scraped
> content as untrusted (§4); the content-script↔worker bridge must validate
> shape (it does) and, if ever externally reachable, sender (§5); never persist
> PoE session/account data in plaintext (§6); host permissions already narrow to
> poe.ninja (§1) — keep them that way.

## 1. Permissions — least privilege

| Key | Granted | Use for |
|---|---|---|
| `permissions` | install | API strings (`storage`, `scripting`, `alarms`, `activeTab`) |
| `host_permissions` | install | hosts you must always reach (fetch/CORS, cookies, auto-injected CS) |
| `optional_permissions` | runtime via `permissions.request()` in a user gesture | APIs for some flows |
| `optional_host_permissions` | runtime | host access on demand — shrinks the install prompt |

- **Prefer `activeTab`** over host permissions where possible: temporary access
  to the current tab after a user gesture, auto-revoked on navigation, **no
  install warning**. Chrome's stated alternative to `<all_urls>`.
- **Request host access at runtime** (`optional_host_permissions`) instead of
  baking broad hosts into the prompt.
- **Narrow match patterns** (`https://*.example.com/*`), never `<all_urls>` /
  `*://*/*` unless truly needed — broad patterns trigger the scariest warnings,
  longer/stricter store review, and are a top removal trigger.
- Changing `host_permissions`/`content_scripts.matches` **re-triggers consent**
  and can disable the extension until re-approved — scope up front.
- **Firefox:** host perms are optional/user-toggleable and shown in the install
  prompt from v127. Degrade gracefully when withheld (`permissions.contains()`).

## 2. Content Security Policy (extension pages)

Default (safe): `script-src 'self'; object-src 'self'`. Minimum Chrome enforces
(can't relax): `script-src 'self' 'wasm-unsafe-eval'; object-src 'self'`.
Declare it explicitly to document intent:
```json
"content_security_policy": { "extension_pages": "script-src 'self'; object-src 'self'" }
```
Hard rules: **no remote script sources**, **no inline scripts / handlers**,
`'unsafe-eval'` forbidden (`eval`/`new Function`/string `setTimeout` won't run);
`'wasm-unsafe-eval'` only if shipping WASM. Dynamic evaluation → isolate in a
**sandboxed iframe** (has no extension privileges).

**Trusted Types (defense-in-depth):** add `require-trusted-types-for 'script'`
to lock DOM sinks (`innerHTML`, `document.write`, script `src`) so they only
accept sanitized `TrustedHTML`. Roll out report-only first. Chromium supports it
in extension pages; Firefox support is maturing (hardening, not sole defense).

## 3. No remotely hosted code (the MV3 headline)

**All executable logic ships inside the package** — enforced by CSP *and* store
policy. **Banned:** loading JS from a server/CDN; `<script src=https://…>`;
`eval`/`new Function` on strings; `executeScript` with a code string; fetch-then-
run. **Allowed:** bundle libraries locally; fetch remote **config/JSON (data,
not code)**; `scripting.executeScript({func, args})` (function is in your bundle,
only serializable args cross); sandboxed iframe for dynamic eval; WASM with
`'wasm-unsafe-eval'`.

**Firefox** additionally requires **reviewable un-obfuscated source** before
minification/transpilation; minification OK, **obfuscation rejected**.

## 4. Content-script isolation & DOM injection

Content scripts run in an **isolated world** (share DOM, not JS) — don't defeat
it with MAIN-world injection unless required; if you do, treat that code as
fully untrusted with zero access to secrets/privileged messaging.

**Firefox:** Xray vision lets content scripts see original built-in DOM/APIs even
if the page redefined them; reach page objects via `wrappedJSObject` only when
necessary and never trust the result. Note `globalThis !== window` in Firefox CS.

**XSS from scraped/untrusted content is the dominant CS vuln.** Any string from
the page DOM, a third-party API, or a message is untrusted.
- **Never** assign it to `innerHTML`/`outerHTML`/`insertAdjacentHTML` /
  `document.write`, or build `<script>`/`<iframe src>` from it.
- **Safe sinks:** `textContent`/`innerText`, `createElement` + `setAttribute`
  (non-URL), explicit DOM construction.
- **Sanitize** required HTML with a bundled sanitizer (DOMPurify) or native
  `setHTML()`/`Sanitizer`, plus Trusted Types.
- **Keep sensitive UI out of the page DOM** — render in popup/side-panel or a
  Shadow DOM subtree; do sensitive ops in the worker.

**`web_accessible_resources` risks:** exposing resources lets any matching site
**fingerprint** that your extension is installed and can reach XSS bugs in
bundled HTML/JS. Keep it empty unless needed; pair `resources` with **narrow
`matches`** (never wildcard); use **`"use_dynamic_url": true"`** to rotate the id.

> **This repo** exposes only `images/bookmark-folder/*.png` scoped to the trade
> matches — narrow and non-executable. Good. Consider `use_dynamic_url` if
> fingerprinting is a concern.

## 5. Message-passing security

Content scripts are **less trusted than the worker** (a compromised renderer can
forge their messages); page-originated messages are fully untrusted.

- **Internal (`onMessage`/`onConnect`):** validate `type`/`action` against an
  **allow-list**, validate payload shape/values, never eval/innerHTML message
  data. Use `sender.tab`/`url`/`origin`/`frameId` to confirm origin before
  privileged actions. Don't let a content script name an arbitrary URL to fetch.
- **External (`onMessageExternal`/`onConnectExternal`):** always validate
  `sender.id` (other extension) and/or `sender.url`/`origin` (page) against an
  allow-list; reject the rest. **Scope `externally_connectable` tightly**
  (specific matches/ids, never wildcards) — over-broad lets any site reach your
  worker.
- **`postMessage` page↔CS bridge:** check `event.source === window` **and**
  `event.origin` + a message discriminator; **never eval** the payload (it would
  run with content-script privileges).

> **This repo:** the worker validates message *shape* (`isPoeNinjaRequest`) and
> `return true`s for the async response — correct. It does **not** validate
> `sender`, which is currently fine (no `externally_connectable`). Two hardening
> items: (1) if external connectivity is ever added, validate `sender.id`/origin;
> (2) constrain the `resource` string to known poe.ninja resource shapes rather
> than interpolating it raw into the fetch URL.

## 6. Data handling

- **`chrome.storage` is NOT encrypted** — `local`/`sync` are plaintext on disk
  and readable by content scripts by default. Don't store secrets there. Prefer
  **`storage.session`** (in-memory, cleared on restart, hidden from content
  scripts by default via `setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'})`).
- **Never hardcode secrets/API keys in the bundle** — it's public (unzip the
  `.crx`/`.xpi`). Route privileged calls through a backend / per-user OAuth;
  scope + rotate keys; protect the **publishing** API key too.
- **Treat every third-party API response as untrusted** — validate schema; never
  inject fields into the DOM unsanitized.
- **HTTPS everywhere.** In MV3 content-script cross-origin `fetch` needs server
  CORS (host perms don't grant it to content scripts) — route privileged fetches
  through the worker.
- **Data minimization:** collect only what the feature needs (Chrome "Limited
  Use" / Firefox policies remove over-collectors); privacy policy + up-front
  disclosure required; explicit consent for personal-data transmission.

> **This repo** ships no API keys and poe.ninja needs none — keep it that way.
> Don't persist PoE account/session data in plaintext `storage.local`.

## 7. Supply chain

Because remote code is banned, **whatever ships is frozen into a signed,
auto-updating artifact** — a malicious dep reaches every user (real 2024–25
incidents: npm `debug`/`chalk` compromise; ~35 hijacked Chrome extensions incl.
Cyberhaven; Trust Wallet $7M via leaked publishing key).
- **Commit the lockfile**; build frozen (`pnpm install --frozen-lockfile` /
  `npm ci`).
- **Audit in CI** (`pnpm audit` / Snyk / OWASP Dependency-Check); re-audit after
  every bump.
- **Minimize dependency surface**; vendor small utils; review `postinstall`
  scripts.
- **Verify the built artifact**; **protect publishing** (2FA/hardware keys,
  scoped/rotated store API keys, watch for OAuth-consent phishing).

> **This repo** commits `pnpm-lock.yaml`, CI uses `--frozen-lockfile`, and the
> runtime dep surface is essentially zero (build-only deps). Add `pnpm audit` to
> CI before release.

## 8. Store review triggers (rejection/removal)

**Chrome Web Store:** obfuscated code; remotely hosted code; excess permissions
/ not single-purpose; broad host perms; missing/incomplete data disclosure or
privacy policy; deceptive/hidden behavior. **Firefox AMO:** same + **reviewable
un-obfuscated source required**, encryption in transit, explicit opt-in consent;
Mozilla can block published versions retroactively.

## Pre-submission checklist

**Permissions** — only used APIs; `activeTab` over host perms where feasible;
narrow hosts (no `<all_urls>`); optional perms behind a gesture with graceful
degradation.
**CSP/code** — explicit `extension_pages` CSP; no inline/eval/string
`executeScript`; no remote scripts; dynamic eval sandboxed; Trusted Types where
supported.
**DOM/CS** — untrusted data never in `innerHTML`; stay isolated-world; sensitive
UI in popup/side-panel/Shadow DOM; `web_accessible_resources` empty or narrow +
`use_dynamic_url`.
**Messaging** — external handlers validate `sender.id`/origin;
`externally_connectable` tightly scoped; `postMessage` checks source+origin;
inbound validated against allow-list + schema.
**Data** — no bundled secrets; sensitive data in `storage.session`
(`TRUSTED_CONTEXTS`); HTTPS; third-party responses validated; privacy policy +
minimization.
**Supply chain** — lockfile committed; frozen CI build; audit clean in CI; deps
minimized; 2FA on store accounts; publishing keys scoped/rotated; Firefox source
ready.

## Antipatterns

`<all_urls>` "to be safe" · CDN `<script src>` / fetch-then-eval ·
`el.innerHTML = scrapedContent` · `eval(event.data)` · `onMessageExternal` with
no sender check / broad `externally_connectable` · secrets in `storage.local` or
the bundle · trusting MAIN-world objects · broad `web_accessible_resources` ·
obfuscating code · unpinned deps / no audit · assuming Chrome behavior on Firefox.

## Sources

- Chrome — stay secure: https://developer.chrome.com/docs/extensions/develop/security-privacy/stay-secure
- Chrome — CSP (manifest): https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy
- Chrome — improve security / remote code: https://developer.chrome.com/docs/extensions/develop/migrate/improve-security
- Chrome — declare permissions: https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions
- Chrome — activeTab: https://developer.chrome.com/docs/extensions/develop/concepts/activeTab
- Chrome — match patterns: https://developer.chrome.com/docs/extensions/develop/concepts/match-patterns
- Chrome — messaging: https://developer.chrome.com/docs/extensions/develop/concepts/messaging
- Chrome — web_accessible_resources: https://developer.chrome.com/docs/extensions/reference/manifest/web-accessible-resources
- Chrome — storage: https://developer.chrome.com/docs/extensions/reference/api/storage
- Chrome Web Store — program policies: https://developer.chrome.com/docs/webstore/program-policies/
- MDN — content scripts (isolation/Xray/postMessage): https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Content_scripts
- Firefox — add-on policies: https://extensionworkshop.com/documentation/publish/add-on-policies/
- web.dev — Trusted Types: https://web.dev/articles/trusted-types
- OWASP — Browser Extension Vulnerabilities: https://cheatsheetseries.owasp.org/cheatsheets/Browser_Extension_Vulnerabilities_Cheat_Sheet.html
- Sekoia — targeted CS extension attack: https://blog.sekoia.io/targeted-supply-chain-attack-against-chrome-browser-extensions/
- Sygnia — npm supply-chain attack (Sep 2025): https://www.sygnia.co/threat-reports-and-advisories/npm-supply-chain-attack-september-2025/
