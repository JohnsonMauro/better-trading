// `<bt-pinned-items>` — the Pinned Items tab. Unlike the other panel views this
// is a LIGHT-DOM element (no shadow root): it re-displays cloned trade-site
// markup (item tooltip, icon, price), which relies on the trade site's own
// document-level CSS. Shadow DOM would isolate that CSS out and render the item
// unstyled, so the view lives in the document and is projected into the shadow
// panel body through a named <slot>. Our own chrome is styled by the light-DOM
// `pinned-items.css`. Ported from the legacy `page/pinned-items` pod.

import {t} from '../i18n/t';
import {LOCALE_CHANGE_EVENT} from '../i18n/locale-controller';
import type {
  PinnedItem,
  PinnedItemsStore,
} from '../item-results/pinned-items-store';

// Scroll-to-item glow timing, ported from the legacy pod.
const GLOW_DELAY_MS = 250;
const GLOW_DURATION_MS = 2000;
const GLOW_CLASS = 'bt-pinned-glow';

// Registry-free controller (content scripts have no `customElements`): owns a
// light-DOM host element and re-displays cloned trade markup inside it. Unlike
// the shadow-DOM views it does NOT extend BtElement — it must stay in the light
// DOM so the trade site's document-level CSS styles the cloned items.
export class BtPinnedItemsView {
  readonly host: HTMLElement;
  private store: PinnedItemsStore | null = null;
  private unsubscribe: (() => void) | null = null;
  private readonly onLocaleChange = (): void => this.render();

  constructor() {
    this.host = document.createElement(BT_PINNED_ITEMS_TAG);
    document.addEventListener(LOCALE_CHANGE_EVENT, this.onLocaleChange);
  }

  configure(store: PinnedItemsStore): void {
    this.store = store;
    this.unsubscribe?.();
    this.unsubscribe = store.subscribe(() => this.render());
    this.render();
  }

  // Detaches the locale listener and store subscription. Call when the host is
  // permanently removed.
  destroy(): void {
    document.removeEventListener(LOCALE_CHANGE_EVENT, this.onLocaleChange);
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  private render(): void {
    this.host.replaceChildren();
    if (!this.store) return;

    const root = document.createElement('div');
    root.className = 'bt-pinned-items';

    const items = this.store.list();
    if (items.length === 0) {
      root.append(alertBox(t('pinned-items.empty')));
    } else {
      for (const item of items) root.append(this.renderItem(item));
      root.append(this.clearButton());
    }

    root.append(alertBox(t('pinned-items.warning')));
    this.host.append(root);
  }

  private renderItem(item: PinnedItem): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.className = 'bt-pinned-item';

    // The store owns these clones; appending moves them here (re-render reuses
    // the same nodes since they are detached by replaceChildren first).
    wrapper.append(item.popup);

    const iconWrapper = document.createElement('div');
    iconWrapper.className = 'bt-pinned-item-icon';
    iconWrapper.append(item.icon);
    wrapper.append(iconWrapper);

    wrapper.append(item.price);
    wrapper.append(this.actions(item.id));
    return wrapper;
  }

  private actions(id: string): HTMLElement {
    const actions = document.createElement('div');
    actions.className = 'bt-pinned-item-actions';

    const scroll = button(t('pinned-items.scroll-to-item'), () =>
      this.scrollToItem(id),
    );
    scroll.classList.add('bt-pinned-item-scroll');

    const unpin = button(t('pinned-items.unpin-item'), () =>
      this.store?.unpin(id),
    );

    actions.append(scroll, unpin);
    return actions;
  }

  private clearButton(): HTMLElement {
    const clear = button(t('pinned-items.clear'), () => this.store?.clear());
    clear.classList.add('bt-pinned-clear');
    return clear;
  }

  private scrollToItem(id: string): void {
    const row = document.querySelector<HTMLElement>(
      `div.row[data-id="${CSS.escape(id)}"]`,
    );
    if (!row) return;

    row.scrollIntoView({block: 'center'});
    window.setTimeout(() => {
      row.classList.add(GLOW_CLASS);
      window.setTimeout(
        () => row.classList.remove(GLOW_CLASS),
        GLOW_DURATION_MS,
      );
    }, GLOW_DELAY_MS);
  }
}

function button(label: string, onClick: () => void): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'bt-pinned-button';
  btn.textContent = label;
  btn.addEventListener('click', onClick);
  return btn;
}

function alertBox(message: string): HTMLElement {
  const box = document.createElement('div');
  box.className = 'bt-pinned-alert';
  box.setAttribute('role', 'note');
  box.textContent = message;
  return box;
}

export const BT_PINNED_ITEMS_TAG = 'bt-pinned-items';
