// Mounts the injected UI into the trade page: a fixed right-hand container that
// hosts the `<bt-panel>` (shadow DOM), plus a light-DOM toggle button. Adds the
// `bt-body` class the layout CSS keys off, and starts collapsed so the panel
// never covers the site until the user opens it.

import {
  defineBtPanel,
  BT_PANEL_TAG,
  type BtPanel,
  type PanelView,
} from './components/bt-panel';
import {t} from './i18n/t';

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
}

export function mountUi(
  views: readonly PanelView[],
  options: MountOptions = {},
): MountedUi {
  const doc = options.doc ?? document;
  defineBtPanel();

  doc.body.classList.add(BODY_CLASS);

  const container = doc.createElement('div');
  container.id = CONTAINER_ID;

  const panel = doc.createElement(BT_PANEL_TAG) as BtPanel;
  if (options.banner) container.append(options.banner);
  container.append(panel);

  const toggle = doc.createElement('button');
  toggle.id = TOGGLE_ID;
  toggle.type = 'button';
  toggle.textContent = t('panel.title');
  toggle.setAttribute('aria-label', t('panel.toggle'));

  doc.body.append(container, toggle);
  panel.setViews(views);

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

  toggle.addEventListener('click', () => api.toggle());
  api.setCollapsed(options.startCollapsed ?? true);

  return api;
}
