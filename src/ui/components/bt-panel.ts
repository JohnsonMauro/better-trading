// `<bt-panel>` — the injected panel shell: a titled header, a tab strip, and a
// body that shows the active tab's view. Views are registered by the UI
// controller via `setViews`; the panel owns only which tab is active.

import {BtElement} from './bt-element';
import {t} from '../i18n/t';
import type {MessageKey} from '../i18n/locales/en';

export interface PanelView {
  readonly id: string;
  readonly labelKey: MessageKey;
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
    .bt-panel { display: flex; flex-direction: column; height: 100%; }
    .bt-panel-header {
      padding: var(--bt-space-y) var(--bt-space-x) 0;
      border-bottom: 1px solid var(--bt-gray);
    }
    .bt-panel-titlebar {
      display: flex;
      align-items: center;
      gap: var(--bt-space-x);
      margin-bottom: var(--bt-space-y);
    }
    .bt-panel-title {
      flex: 1;
      margin: 0;
      font-family: var(--bt-font-primary);
      font-size: 18px;
      color: var(--bt-white);
    }
    .bt-panel-tabs { display: flex; gap: 2px; }
    .bt-panel-tab {
      flex: 1;
      padding: 6px 8px;
      border: 1px solid var(--bt-gray);
      border-bottom: none;
      border-radius: var(--bt-radius) var(--bt-radius) 0 0;
      background: transparent;
      color: var(--bt-gray-alt);
      font: inherit;
      cursor: pointer;
    }
    .bt-panel-tab:hover { color: var(--bt-beige); }
    .bt-panel-tab[aria-selected='true'] {
      background: var(--bt-gray);
      color: var(--bt-white);
    }
    .bt-panel-body { flex: 1; overflow-y: auto; padding: var(--bt-space-y) var(--bt-space-x); }
  `;

  private views: readonly PanelView[] = [];
  private activeId: string | null = null;

  setViews(views: readonly PanelView[]): void {
    this.views = views;
    if (
      this.activeId === null ||
      !views.some((view) => view.id === this.activeId)
    ) {
      this.activeId = views[0]?.id ?? null;
    }
    if (this.isConnected) this.rerender();
  }

  get activeView(): string | null {
    return this.activeId;
  }

  protected render(): void {
    const panel = document.createElement('div');
    panel.className = 'bt-panel';
    panel.append(this.renderHeader(), this.renderBody());
    this.root.append(panel);
  }

  private renderHeader(): HTMLElement {
    const header = document.createElement('div');
    header.className = 'bt-panel-header';

    const titlebar = document.createElement('div');
    titlebar.className = 'bt-panel-titlebar';

    const title = document.createElement('h1');
    title.className = 'bt-panel-title';
    title.textContent = t('panel.title');

    // Light-DOM header actions (e.g. the language selector) projected here.
    const actions = document.createElement('slot');
    actions.name = 'header-actions';

    titlebar.append(title, actions);

    const tabs = document.createElement('div');
    tabs.className = 'bt-panel-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', t('panel.title'));
    tabs.addEventListener('keydown', (event) => this.onTabKey(event));
    for (const view of this.views) tabs.append(this.renderTab(view));

    header.append(titlebar, tabs);
    return header;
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
    tab.textContent = t(view.labelKey);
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

export function defineBtPanel(): void {
  if (!customElements.get(BT_PANEL_TAG))
    customElements.define(BT_PANEL_TAG, BtPanel);
}
