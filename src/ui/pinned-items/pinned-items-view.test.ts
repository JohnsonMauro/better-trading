import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {
  type BtPinnedItemsView,
  BT_PINNED_ITEMS_TAG,
  definePinnedItemsView,
} from './pinned-items-view';
import {PinnedItemsStore} from '../item-results/pinned-items-store';
import hundredChaos from '../../infrastructure/trade-site/__fixtures__/hundred-chaos';

function addRow(id: string): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = hundredChaos;
  const row = wrapper.querySelector<HTMLElement>('div.row')!;
  row.dataset.id = id;
  row.toggleAttribute('bt-enhanced', true);
  document.body.append(row);
  return row;
}

function mountView(store: PinnedItemsStore): BtPinnedItemsView {
  const view = document.createElement(BT_PINNED_ITEMS_TAG) as BtPinnedItemsView;
  document.body.append(view);
  view.configure(store);
  return view;
}

beforeEach(() => {
  definePinnedItemsView();
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('BtPinnedItemsView', () => {
  it('shows the empty note and the warning when nothing is pinned', () => {
    const view = mountView(new PinnedItemsStore());

    // Empty note + the always-on warning, no item cards, no clear button.
    const alerts = view.querySelectorAll('.bt-pinned-alert');
    expect(alerts).toHaveLength(2);
    expect(view.querySelector('.bt-pinned-item')).toBeNull();
    expect(view.querySelector('.bt-pinned-clear')).toBeNull();
  });

  it('renders a card per pinned item and re-renders on store change', () => {
    const store = new PinnedItemsStore();
    const row = addRow('a');
    const view = mountView(store);

    store.toggle(row);

    expect(view.querySelectorAll('.bt-pinned-item')).toHaveLength(1);
    expect(
      view.querySelector('.bt-pinned-item .itemName')?.textContent,
    ).toContain('The Taming');
    expect(view.querySelector('.bt-pinned-clear')).not.toBeNull();
  });

  it('unpins via the item action button', () => {
    const store = new PinnedItemsStore();
    const row = addRow('a');
    const view = mountView(store);
    store.toggle(row);

    const unpin = [
      ...view.querySelectorAll<HTMLButtonElement>('.bt-pinned-button'),
    ].find((b) => b.textContent === 'Unpin')!;
    unpin.click();

    expect(store.isEmpty).toBe(true);
    expect(view.querySelector('.bt-pinned-item')).toBeNull();
  });

  it('clears all via the clear button', () => {
    const store = new PinnedItemsStore();
    const view = mountView(store);
    store.toggle(addRow('a'));
    store.toggle(addRow('b'));

    view.querySelector<HTMLButtonElement>('.bt-pinned-clear')!.click();

    expect(store.isEmpty).toBe(true);
    expect(view.querySelectorAll('.bt-pinned-item')).toHaveLength(0);
  });

  it('unsubscribes from the store on disconnect', () => {
    const store = new PinnedItemsStore();
    const view = mountView(store);
    view.remove();

    // No throw and no re-render side effects when the store changes afterwards.
    expect(() => store.toggle(addRow('a'))).not.toThrow();
    expect(view.querySelector('.bt-pinned-item')).toBeNull();
  });
});
