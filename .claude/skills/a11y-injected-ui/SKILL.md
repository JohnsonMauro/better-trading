---
name: a11y-injected-ui
description: >-
  Accessibility (WCAG 2.2 + WAI-ARIA APG) reference for UI injected into a
  third-party page via a content script using native Web Components + open Shadow
  DOM. Per-component ARIA/keyboard specs (tabs, tree, menu button, listbox,
  disclosure, dialog, icon buttons), the flags-for-languages problem, cross-root
  Shadow-DOM ARIA caveats, i18n+a11y (lang/dir), a scoped WCAG 2.2 checklist,
  and axe/Playwright + screen-reader testing. Load when building/reviewing any
  injected UI, tabs, forms, the bookmark tree, the language selector, or the
  about popover, or when auditing accessibility.
---

# Accessibility for Injected Web-Component UI

Scope: MV3 content-script UI, native Web Components with **open** Shadow DOM,
plain CSS, vanilla TS, injected into pathofexile.com/trade. Target Chrome,
Firefox, Edge (Safari later).

> **This repo:** UI is `src/ui/` (`BtElement` shadow-DOM base, `<bt-panel>`
> tabs, bookmark tree, forms, changelog banner; toggle in `host.ts`). Apply this
> when adding the language selector, about popover, or auditing existing components.

## 0. Highest-leverage decisions

1. **Never use a flag alone to mean a language** — flags are countries, not
   languages (fails WCAG 1.1.1/4.1.2). Show the **native language name as real
   text** (`Português (Brasil)`, `日本語`…) with `lang` on each option. If flags
   stay for visual flavor, make them **decorative** (`aria-hidden="true"`/`alt=""`)
   and always pair with the text name.
2. **Don't use `role="menu"` for a language picker** — `menu`/`menuitem` are for
   app/OS commands. Picking a value → native `<select>`, APG **Listbox**, or a
   menu button with **`menuitemradio`** (`aria-checked`). Navigating to localized
   URLs → **disclosure + list of `<a hreflang lang>` links**.
3. **Give native drag-and-drop a keyboard/no-drag alternative** (WCAG 2.5.7):
   Move-up/down buttons or a "move to…" menu on each tree node.
4. **IDREF ARIA does not cross Shadow DOM boundaries** — keep each composite
   widget in one shadow root; prefer `aria-label` + roving `tabindex` over
   `aria-labelledby`/`aria-controls`/`aria-activedescendant`.
5. **Every icon-only button needs an accessible name** via visually-hidden text
   (more robust than `aria-label`); mark the SVG/emoji `aria-hidden="true"`.

## 1. WCAG 2.2 criteria that matter here

| SC | Lvl | Relevance |
|----|-----|-----------|
| 1.1.1 Non-text content | A | flag/icon buttons need text alt; decorative icons hidden |
| 1.3.1 Info & relationships | A | tabs/tree/form structure via roles/labels/`for` |
| 1.4.3 Contrast | AA | text ≥4.5:1 **against PoE's real dark bg**, not a mock |
| 1.4.11 Non-text contrast | AA | borders, focus rings, selected states ≥3:1 |
| 2.1.1/2.1.2 Keyboard / no trap | A | all operable; trap only in modal |
| 2.4.3 Focus order | A | tab order follows visual order |
| 2.4.7 Focus visible | AA | never `outline:none` without replacement; `:focus-visible` |
| 2.4.11 Focus not obscured | AA (2.2) | focused item not fully hidden by sticky/overlay — you overlay a 3rd-party page; use `scroll-padding` |
| **2.5.7 Dragging movements** | AA (2.2) | **drag reorder needs a no-drag alternative** |
| **2.5.8 Target size** | AA (2.2) | pointer targets ≥24×24 CSS px (or spacing exception) — the "i" icon, reorder handles |
| 4.1.2 Name, role, value | A | every custom control: role + accessible name + state |
| 4.1.3 Status messages | AA | result counts, "saved", errors via `role="status"`/`alert`/`aria-live` |
| 2.3.3 Animation | AAA | respect `prefers-reduced-motion` on reorder/expand |

## 2. Per-component ARIA + keyboard (WAI-ARIA APG)

**Tabs** (`<bt-panel>`): container `role="tablist"` + `aria-label`; tabs
`role="tab"` + `aria-selected` + `aria-controls` + `id`; panels `role="tabpanel"`
+ `aria-labelledby` (+ `tabindex="0"` only if no focusable content). Roving
tabindex (active `0`, rest `-1`). Keys: Left/Right (or Up/Down if vertical) move
+ wrap, Home/End optional, `Tab` leaves the tablist. Prefer **automatic
activation** (panels are cheap). Keep tabs+panels in **one shadow root** (IDREF).

**Tree** (bookmark folders): `role="tree"`+`aria-label`; nodes `role="treeitem"`;
child containers `role="group"`; parents `aria-expanded`; `aria-selected`;
`aria-level`/`aria-setsize`/`aria-posinset` when dynamic. **Roving tabindex**
(not `aria-activedescendant` — IDREF, fragile in shadow DOM). Keys: Up/Down move
visible nodes; Right expand→first child; Left collapse→parent; Home/End;
Enter/Space select/expand; type-ahead. **Reorder alternative for 2.5.7:** Move
up/down buttons or documented `Alt+Up/Down`.

**Menu button** (only if language picker is a true menu): trigger native
`<button>` + `aria-haspopup="menu"` + `aria-expanded`; popup `role="menu"`, items
`role="menuitemradio"`+`aria-checked` for single-choice. Keys: Enter/Space/Down
open+focus first, Up open+focus last; Up/Down move; type-ahead; Enter activate;
**Esc close + return focus to button**; Tab closes and moves out. Menus hold
only menu roles.

**Listbox** (recommended custom language dropdown): `role="listbox"`, options
`role="option"`+`aria-selected`. ≈ native `<select>` semantics — a value picker,
not navigation, not an app menu.

**Disclosure** (about "i" popover): native `<button>` + `aria-expanded` +
`aria-controls`. Enter/Space toggle; Esc close + restore focus if overlay. Right
minimal pattern for an info reveal — not a menu.

**Dialog** (confirm/delete/edit-modal): `role="dialog"` + `aria-modal="true"` +
`aria-labelledby`/`aria-label`. On open move focus in; **trap focus** (the one
place trapping is allowed); Esc close; **on close return focus to invoker**.
`attachShadow({mode:'open', delegatesFocus:true})` helps; walk
`shadowRoot.activeElement` to find real focus.

**Buttons** (icon-only: about-i, reorder, tabs): native `<button type="button">`.
**Accessible name mandatory.** Toggle buttons use `aria-pressed` and the label
must not change on toggle.

## 3. Icon buttons, flags, the language selector

**Icon-only button** — most robust naming = visually-hidden text inside the
button; icon `aria-hidden`:
```html
<button type="button">
  <svg aria-hidden="true" focusable="false" width="24" height="24">…</svg>
  <span class="visually-hidden">About Better Trading</span>
</button>
```
Don't rely on `title` (hover-only, unreliable). Hit area ≥24×24 (2.5.8).

**Flags for languages — the rule:** flags are countries, not languages (Spanish
spans many countries; Switzerland has many languages; politically loaded). A
flag-only control gives no reliable accessible name for the *language*.
**Do instead:** native language name as text + `lang` per option:
```html
<button role="menuitemradio" aria-checked="false" lang="ja">
  <span aria-hidden="true" class="flag">🇯🇵</span> 日本語
</button>
```
The flag is decorative; the text carries meaning + accessible name. For the
closed trigger prefer a **globe/translate icon** over one country's flag. English
→ a **neutral** (globe/language) flag, never a specific country.

**Which control:** setting the UI language (a value) → native `<select>` (also
sidesteps most shadow-DOM ARIA issues), else Listbox or menu button w/
`menuitemradio`. Navigating to localized pages → disclosure + `<a hreflang lang>`
links. Never `role="menu"` for plain choices/links.

## 4. Shadow DOM a11y caveats (open roots)

**IDREF ARIA does not cross shadow boundaries.** These break across roots today:
`aria-labelledby`, `aria-describedby`, `aria-controls`, `aria-activedescendant`,
`aria-owns`, `aria-details`, `<label for>`. They work only within the **same**
root (or to an **ancestor** root), never to a sibling/descendant component.

Consequences: keep each composite (tabs+panels, tree, dialog, listbox
trigger+options) **self-contained in one shadow root**; prefer `aria-label` over
`aria-labelledby` across seams; roving `tabindex` over `aria-activedescendant`;
put form input + its `<label>` in the same root (or `aria-label` the input).
The a11y tree is flattened (open shadow content is exposed) — it's the *IDREF
wiring* that fails. `aria-live`/`role="status"` work inside shadow roots — use
them for cross-cutting announcements.

Focus: `delegatesFocus:true` routes host focus inward; `document.activeElement`
returns the host, walk `shadowRoot.activeElement`. Emerging cross-root fixes
(ARIA element reflection `ariaLabelledByElements`; Reference Target
`referenceTarget`) are **not cross-browser / not shipped** — design without them.

## 5. i18n + a11y overlap

- Set `lang` on the **injected root** to the UI language (`<div id="bt-root"
  lang="pt-BR">`); update on switch. Drives SR pronunciation/hyphenation.
- Set `lang` on **each language option** (mixed-language list).
- Link options → add `hreflang`.
- Target locales **pt-BR, es, zh, ja, ru, de, en** are all **LTR** — set
  `dir="ltr"` explicitly on the root; use logical CSS props (`margin-inline`) so
  a future RTL locale only needs `dir="rtl"`.
- **Scope `lang`/`dir` to your root**, never the host `<html>` — don't clobber PoE.

## 6. Keyboard & focus

`:focus-visible { outline: 2px solid <≥3:1>; outline-offset: 2px }` — verify
against PoE's dark bg. Logical tab order; roving tabindex inside tablist/tree/
listbox (one tab stop per composite). Don't trap except in modal — the panel
must be escapable back to the page. Esc closes menus/popovers/dialogs + restores
focus to trigger. Don't steal focus into the panel on load — only on explicit
invocation. Wrap the panel in a labeled landmark (`role="complementary"`
`aria-label="Better Trading"`). 2.4.11: focused item not hidden by your sticky
header (`scroll-margin`).

## 7. Testing

**Automated (~30–40%, necessary not sufficient):** `@axe-core/playwright` in a
real browser with WCAG 2.2 tags. axe traverses **open** shadow roots (another
reason `mode:'open'` is right; closed can't be inspected). Scope to the injected
root:
```ts
const results = await new AxeBuilder({page})
  .include('#better-trading-container')
  .withTags(['wcag2a','wcag2aa','wcag22aa'])
  .analyze();
expect(results.violations).toEqual([]);
```
`fromShadowDom` for nested selectors; `locator.ariaSnapshot()` regression-locks
role/name of tabs/tree/menu.

**Linting reality:** `eslint-plugin-jsx-a11y` is **React/JSX-only** — won't lint
vanilla/template-string/web-component markup. No strong general linter exists →
rely on **axe-in-tests + manual review + screen reader**.

**Manual (what automation can't):** keyboard-only pass (each pattern in §2,
2.5.7 non-drag reorder, Esc + focus restore, no unintended trap); screen readers
NVDA+Firefox / NVDA+Chrome (+ VoiceOver+Safari later) — confirm role+name+state,
language names pronounced via `lang`, status messages announced without moving
focus; 200–400% zoom + contrast against real PoE bg; `prefers-reduced-motion`.

## Antipatterns

Flag-only language indicator · `role="menu"` for language/links · icon button
with no name / named only by `title` · IDREF ARIA across two shadow roots ·
`outline:none` w/o replacement · drag as the only reorder path · targets <24px ·
stealing focus into the panel on load · visual-only status messages · setting
`lang`/`dir` on host `<html>` · depending on Reference Target/element reflection
in production.

## Sources

- APG Tabs: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
- APG Menu Button: https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
- APG Disclosure: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
- APG Dialog (Modal): https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- APG Tree View: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
- APG Names & Descriptions: https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/
- WCAG 2.2 — 2.5.7 Dragging: https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
- WCAG 2.2 — 2.5.8 Target Size: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- WCAG 2.2 — 4.1.3 Status Messages: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
- WCAG 2.2 — 2.4.11 Focus Not Obscured: https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html
- Shadow DOM + ARIA (Nolan Lawson): https://nolanlawson.com/2022/11/28/shadow-dom-and-accessibility-the-trouble-with-aria/
- Cross-root ARIA references (Matuzović): https://www.matuzo.at/blog/2023/web-components-accessibility-faq/aria-references/
- USWDS "Select a language": https://designsystem.digital.gov/patterns/select-a-language/selected-content/
- Flags Are Not Languages: https://www.flagsarenotlanguages.com/blog/best-practice-for-presenting-languages/
- Adrian Roselli "Be Careful Using 'Menu'": https://adrianroselli.com/2023/05/be-careful-using-menu.html
- Sara Soueidan "Accessible Icon Buttons": https://www.sarasoueidan.com/blog/accessible-icon-buttons/
- Playwright Accessibility Testing: https://playwright.dev/docs/accessibility-testing
- axe-core context/shadow DOM: https://github.com/dequelabs/axe-core/blob/develop/doc/context.md
