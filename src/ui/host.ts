// Mounts the injected UI into the trade page: a fixed right-hand container that
// hosts the `<bt-panel>` (shadow DOM), plus a light-DOM toggle button. Adds the
// `bt-body` class the layout CSS keys off, and starts collapsed so the panel
// never covers the site until the user opens it.

import {BtPanel, type PanelView} from './components/bt-panel';
import {t} from './i18n/t';
import {LOCALE_CHANGE_EVENT, getCurrentLocale} from './i18n/locale-controller';
import {localeInfo} from './i18n/locales';

const CONTAINER_ID = 'better-trading-container';
const TOGGLE_ID = 'better-trading-toggle';
const BODY_CLASS = 'bt-body';
const COLLAPSED_CLASS = 'bt-is-collapsed';

export interface MountedUi {
  readonly panel: BtPanel;
  setCollapsed(collapsed: boolean): void;
  toggle(): void;
  readonly collapsed: boolean;
}

export interface MountOptions {
  readonly doc?: Document;
  readonly startCollapsed?: boolean;
  // Optional element rendered above the panel (e.g. the changelog banner).
  readonly banner?: HTMLElement;
  // Light-DOM children appended to the panel host, projected into the shadow
  // body through a matching <slot name> (see slot-based PanelViews). Used for
  // content that must keep the trade site's document-level CSS.
  readonly slotted?: readonly HTMLElement[];
  // Absolute URL of the brand logo (runtime.getURL), shown in the panel header.
  readonly logoUrl?: string;
}

export function mountUi(
  views: readonly PanelView[],
  options: MountOptions = {},
): MountedUi {
  const doc = options.doc ?? document;

  doc.body.classList.add(BODY_CLASS);

  const container = doc.createElement('div');
  container.id = CONTAINER_ID;
  // Landmark so screen-reader users can jump to/skip the injected panel.
  container.setAttribute('role', 'complementary');
  container.setAttribute('aria-label', t('panel.title'));
  // Tag the injected UI subtree with the active locale (assistive tech + correct
  // font/hyphenation) without touching the host page's <html lang>.
  container.lang = localeInfo(getCurrentLocale()).lang;

  const panel = new BtPanel();
  if (options.logoUrl) panel.logoUrl = options.logoUrl;
  // Light-DOM children projected into the panel's shadow slots.
  for (const child of options.slotted ?? []) panel.host.append(child);
  if (options.banner) container.append(options.banner);
  container.append(panel.host);

  const toggle = doc.createElement('button');
  toggle.id = TOGGLE_ID;
  toggle.type = 'button';
  toggle.textContent = t('panel.title');
  toggle.setAttribute('aria-label', t('panel.toggle'));

  // Keep the toggle's accessible name and the root lang in sync on switch.
  doc.addEventListener(LOCALE_CHANGE_EVENT, () => {
    toggle.setAttribute('aria-label', t('panel.toggle'));
    container.lang = localeInfo(getCurrentLocale()).lang;
  });

  doc.body.append(container, toggle);
  panel.setViews(views);
  panel.mount();

  const api: MountedUi = {
    panel,
    get collapsed() {
      return doc.body.classList.contains(COLLAPSED_CLASS);
    },
    setCollapsed(collapsed: boolean) {
      doc.body.classList.toggle(COLLAPSED_CLASS, collapsed);
    },
    toggle() {
      doc.body.classList.toggle(COLLAPSED_CLASS);
    },
  };

  // The panel's header collapse button closes the panel (legacy parity).
  panel.collapse = () => api.setCollapsed(true);

  toggle.addEventListener('click', () => api.toggle());
  api.setCollapsed(options.startCollapsed ?? true);

  return api;
}
