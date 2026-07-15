// `<bt-panel>` — the injected panel shell: a titled header, a tab strip, and a
// body that shows the active tab's view. Views are registered by the UI
// controller via `setViews`; the panel owns only which tab is active.

import {BtElement} from './bt-element';
import {t} from '../i18n/t';
import type {MessageKey} from '../i18n/locales/en';

export interface PanelView {
  readonly id: string;
  readonly labelKey: MessageKey;
  readonly element: HTMLElement;
}

export class BtPanel extends BtElement {
  static override styles = `
    :host { display: block; height: 100%; }
    .bt-panel { display: flex; flex-direction: column; height: 100%; }
    .bt-panel-header {
      padding: var(--bt-space-y) var(--bt-space-x) 0;
      border-bottom: 1px solid var(--bt-gray);
    }
    .bt-panel-title {
      margin: 0 0 var(--bt-space-y);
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

    const title = document.createElement('h1');
    title.className = 'bt-panel-title';
    title.textContent = t('panel.title');

    const tabs = document.createElement('div');
    tabs.className = 'bt-panel-tabs';
    tabs.setAttribute('role', 'tablist');
    for (const view of this.views) tabs.append(this.renderTab(view));

    header.append(title, tabs);
    return header;
  }

  private renderTab(view: PanelView): HTMLElement {
    const tab = document.createElement('button');
    tab.className = 'bt-panel-tab';
    tab.type = 'button';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', String(view.id === this.activeId));
    tab.dataset.viewId = view.id;
    tab.textContent = t(view.labelKey);
    tab.addEventListener('click', () => this.selectView(view.id));
    return tab;
  }

  private renderBody(): HTMLElement {
    const body = document.createElement('div');
    body.className = 'bt-panel-body';
    const active = this.views.find((view) => view.id === this.activeId);
    if (active) body.append(active.element);
    return body;
  }

  private selectView(id: string): void {
    if (id === this.activeId) return;
    this.activeId = id;
    this.rerender();
  }
}

export const BT_PANEL_TAG = 'bt-panel';

export function defineBtPanel(): void {
  if (!customElements.get(BT_PANEL_TAG))
    customElements.define(BT_PANEL_TAG, BtPanel);
}
