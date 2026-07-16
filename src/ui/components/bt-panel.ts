// `<bt-panel>` — the injected panel shell: a titlebar (logo, title, a collapse
// button, and slotted header actions like the language selector), a tab strip,
// and a body that shows the active tab's view. Views are registered by the UI
// controller via `setViews`; the panel owns only which tab is active. The look
// mirrors the legacy Ember panel: brand header + underline (not boxed) tabs.

import {BtElement} from './bt-element';
import {icon, type IconName} from './icons';
import {t} from '../i18n/t';
import type {MessageKey} from '../i18n/locales/en';

export interface PanelView {
  readonly id: string;
  readonly labelKey: MessageKey;
  // Tab icon (legacy parity); omitted → label only.
  readonly icon?: IconName;
  // A view is rendered either as a shadow-DOM element appended to the body, or
  // (for content that needs the trade site's document-level CSS, e.g. the
  // pinned-items clones) as a named <slot> the composition root fills with a
  // light-DOM child of the panel host. Exactly one of these is set.
  readonly element?: HTMLElement;
  readonly slotName?: string;
}

export class BtPanel extends BtElement {
  static override styles = `
    :host { display: block; height: 100%; }
    .bt-panel {
      display: flex;
      flex-direction: column;
      height: 100%;
      padding: var(--bt-space-y) var(--bt-space-x);
    }

    /* Titlebar — matches legacy header.scss: brand left, actions right. */
    .bt-panel-titlebar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--bt-space-x);
      margin: 5px 0 10px;
    }
    .bt-panel-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      flex: 1;
      min-width: 0;
    }
    .bt-panel-logo {
      width: 30px;
      height: 30px;
      transform: rotate(0);
      transition: transform 0.2s ease;
    }
    .bt-panel-brand:hover .bt-panel-logo { transform: rotate(5deg); }
    .bt-panel-title {
      margin: 0;
      font-family: var(--bt-font-primary);
      font-size: 20px;
      color: var(--bt-white);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bt-panel-actions { display: flex; align-items: center; gap: 6px; }
    .bt-panel-collapse {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 25px;
      height: 25px;
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--bt-white);
      font-size: 22px;
      cursor: pointer;
      transition: color 0.2s ease;
    }
    .bt-panel-collapse:hover,
    .bt-panel-collapse:focus-visible {
      color: rgba(255, 255, 255, 0.8);
      outline: none;
    }

    /* Tabs — legacy root-page-menu: underline, not boxed. */
    .bt-panel-tabs {
      display: flex;
      position: relative;
      width: 100%;
      margin-bottom: 10px;
    }
    .bt-panel-tab {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      padding: 5px 0;
      border: 0;
      border-bottom: 2px solid transparent;
      margin: 0;
      background: transparent;
      color: var(--bt-white);
      font: inherit;
      cursor: pointer;
      transition: 0.2s ease;
      transition-property: background-color, border-color;
    }
    .bt-panel-tab:hover,
    .bt-panel-tab:focus-visible {
      background-color: rgba(90, 56, 6, 0.2);
      outline: none;
    }
    .bt-panel-tab[aria-selected='true'] { border-color: var(--bt-gold-alt); }
    .bt-panel-tab svg { flex: none; }

    .bt-panel-body { flex: 1; overflow-y: auto; }
  `;

  private views: readonly PanelView[] = [];
  private activeId: string | null = null;

  // Absolute URL of the brand logo (runtime.getURL), injected by the host so
  // the pure UI layer never touches the extension API. Null → no logo.
  logoUrl: string | null = null;
  // Collapses the panel; wired by the host to the mounted-UI collapse control.
  collapse: (() => void) | null = null;

  constructor() {
    super(BT_PANEL_TAG);
  }

  setViews(views: readonly PanelView[]): void {
    this.views = views;
    if (
      this.activeId === null ||
      !views.some((view) => view.id === this.activeId)
    ) {
      this.activeId = views[0]?.id ?? null;
    }
    if (this.isMounted) this.rerender();
  }

  get activeView(): string | null {
    return this.activeId;
  }

  protected render(): void {
    const panel = document.createElement('div');
    panel.className = 'bt-panel';
    panel.append(this.renderTitlebar(), this.renderTabs(), this.renderBody());
    this.root.append(panel);
  }

  private renderTitlebar(): HTMLElement {
    const titlebar = document.createElement('div');
    titlebar.className = 'bt-panel-titlebar';

    // Collapse button (legacy angle-right); no-op until the host wires it.
    const collapse = document.createElement('button');
    collapse.type = 'button';
    collapse.className = 'bt-panel-collapse';
    collapse.setAttribute('aria-label', t('panel.toggle'));
    collapse.append(icon('collapse'));
    collapse.addEventListener('click', () => this.collapse?.());

    const brand = document.createElement('div');
    brand.className = 'bt-panel-brand';
    if (this.logoUrl) {
      const logo = document.createElement('img');
      logo.className = 'bt-panel-logo';
      logo.src = this.logoUrl;
      logo.alt = '';
      brand.append(logo);
    }
    const title = document.createElement('h1');
    title.className = 'bt-panel-title';
    title.textContent = t('panel.title');
    brand.append(title);

    // Light-DOM header actions (e.g. the language selector) projected here.
    const actions = document.createElement('div');
    actions.className = 'bt-panel-actions';
    const actionsSlot = document.createElement('slot');
    actionsSlot.name = 'header-actions';
    actions.append(actionsSlot);

    titlebar.append(collapse, brand, actions);
    return titlebar;
  }

  private renderTabs(): HTMLElement {
    const tabs = document.createElement('div');
    tabs.className = 'bt-panel-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', t('panel.title'));
    tabs.addEventListener('keydown', (event) => this.onTabKey(event));
    for (const view of this.views) tabs.append(this.renderTab(view));
    return tabs;
  }

  private renderTab(view: PanelView): HTMLElement {
    const selected = view.id === this.activeId;
    const tab = document.createElement('button');
    tab.className = 'bt-panel-tab';
    tab.type = 'button';
    tab.id = tabId(view.id);
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', String(selected));
    tab.setAttribute('aria-controls', panelId(view.id));
    // Roving tabindex: only the selected tab is in the tab order; arrows move
    // between tabs (WAI-ARIA tabs pattern).
    tab.tabIndex = selected ? 0 : -1;
    tab.dataset.viewId = view.id;
    if (view.icon) tab.append(icon(view.icon));
    const label = document.createElement('span');
    label.textContent = t(view.labelKey);
    tab.append(label);
    tab.addEventListener('click', () => this.selectView(view.id));
    return tab;
  }

  // Automatic-activation tabs: Left/Right wrap, Home/End jump.
  private onTabKey(event: KeyboardEvent): void {
    const ids = this.views.map((view) => view.id);
    const current = this.activeId ? ids.indexOf(this.activeId) : 0;
    if (current === -1) return;

    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = (current + 1) % ids.length;
        break;
      case 'ArrowLeft':
        next = (current - 1 + ids.length) % ids.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = ids.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const nextId = ids[next];
    if (nextId === undefined || nextId === this.activeId) return;
    this.selectView(nextId);
    queueMicrotask(() => this.focusActiveTab());
  }

  private focusActiveTab(): void {
    if (this.activeId)
      this.root.querySelector<HTMLElement>(`#${tabId(this.activeId)}`)?.focus();
  }

  private renderBody(): HTMLElement {
    const body = document.createElement('div');
    body.className = 'bt-panel-body';
    if (this.activeId) {
      body.id = panelId(this.activeId);
      body.setAttribute('role', 'tabpanel');
      body.setAttribute('aria-labelledby', tabId(this.activeId));
      body.tabIndex = 0;
    }
    const active = this.views.find((view) => view.id === this.activeId);
    if (active?.slotName) {
      const slot = document.createElement('slot');
      slot.name = active.slotName;
      body.append(slot);
    } else if (active?.element) {
      body.append(active.element);
    }
    return body;
  }

  private selectView(id: string): void {
    if (id === this.activeId) return;
    this.activeId = id;
    this.rerender();
  }
}

// Tab/panel ids are same-shadow-root, so IDREF wiring (aria-controls /
// aria-labelledby) is valid here (it would not cross a shadow boundary).
function tabId(viewId: string): string {
  return `bt-tab-${viewId}`;
}

function panelId(viewId: string): string {
  return `bt-tabpanel-${viewId}`;
}

export const BT_PANEL_TAG = 'bt-panel';
