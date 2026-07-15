import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {PinnedItemsStore} from './pinned-items-store';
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

afterEach(() => {
  document.body.innerHTML = '';
});

describe('PinnedItemsStore', () => {
  let store: PinnedItemsStore;
  let counter: number;

  beforeEach(() => {
    counter = 0;
    store = new PinnedItemsStore(
      document,
      () => `2026-01-01T00:00:0${counter++}Z`,
    );
  });

  it('pins a row, cloning its parts and keeping insertion order', () => {
    const a = addRow('a');
    const b = addRow('b');

    store.toggle(a);
    store.toggle(b);

    const ids = store.list().map((item) => item.id);
    expect(ids).toEqual(['a', 'b']);
    expect(store.has('a')).toBe(true);
    expect(store.isEmpty).toBe(false);

    const [first] = store.list();
    // Clones, not the live nodes.
    expect(first!.popup).not.toBe(a.querySelector('.middle'));
    expect(first!.popup.querySelector('.itemName')?.textContent).toContain(
      'The Taming',
    );
    expect(first!.pinnedAt).toBe('2026-01-01T00:00:00Z');
  });

  it('toggling an already-pinned row unpins it', () => {
    const a = addRow('a');

    store.toggle(a);
    store.toggle(a);

    expect(store.isEmpty).toBe(true);
    expect(store.has('a')).toBe(false);
  });

  it('reflects the pinned set onto enhanced rows via the bt-pinned class', () => {
    const a = addRow('a');
    const b = addRow('b');

    store.toggle(a);

    expect(a.classList.contains('bt-pinned')).toBe(true);
    expect(b.classList.contains('bt-pinned')).toBe(false);

    store.unpin('a');
    expect(a.classList.contains('bt-pinned')).toBe(false);
  });

  it('notifies subscribers on change and stops after unsubscribe', () => {
    const a = addRow('a');
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.toggle(a);
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    store.clear();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('ignores rows without a data-id or missing clonable parts', () => {
    const noId = addRow('x');
    delete noId.dataset.id;
    store.toggle(noId);
    expect(store.isEmpty).toBe(true);

    const stripped = addRow('y');
    stripped.querySelector('.middle')!.remove();
    store.toggle(stripped);
    expect(store.has('y')).toBe(false);
  });

  it('clear removes all pins and is a no-op when already empty', () => {
    const a = addRow('a');
    const listener = vi.fn();
    store.subscribe(listener);

    store.clear();
    expect(listener).not.toHaveBeenCalled();

    store.toggle(a);
    store.clear();
    expect(store.isEmpty).toBe(true);
    expect(a.classList.contains('bt-pinned')).toBe(false);
  });
});
