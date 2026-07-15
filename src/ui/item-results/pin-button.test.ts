import {afterEach, describe, expect, it} from 'vitest';
import {renderPinButton} from './pin-button';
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

const labels = {pin: 'Pin', unpin: 'Unpin'};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('renderPinButton', () => {
  it('appends a pin button with both labels into the button group', () => {
    const row = addRow('a');
    const store = new PinnedItemsStore();

    renderPinButton(row, store, labels);

    const button = row.querySelector<HTMLButtonElement>(
      '.details .btns .bt-pin-button',
    );
    expect(button).not.toBeNull();
    expect(button!.classList.contains('btn')).toBe(true);
    expect(button!.querySelector('.bt-pin-button-unpinned')?.textContent).toBe(
      'Pin',
    );
    expect(button!.querySelector('.bt-pin-button-pinned')?.textContent).toBe(
      'Unpin',
    );
  });

  it('toggles the store (and the row class) when clicked', () => {
    const row = addRow('a');
    const store = new PinnedItemsStore();
    renderPinButton(row, store, labels);
    const button = row.querySelector<HTMLButtonElement>('.bt-pin-button')!;

    button.click();
    expect(store.has('a')).toBe(true);
    expect(row.classList.contains('bt-pinned')).toBe(true);

    button.click();
    expect(store.has('a')).toBe(false);
    expect(row.classList.contains('bt-pinned')).toBe(false);
  });

  it('is a no-op when the button group is absent', () => {
    const row = addRow('a');
    row.querySelector('.btns')!.remove();
    const store = new PinnedItemsStore();

    expect(() => renderPinButton(row, store, labels)).not.toThrow();
    expect(row.querySelector('.bt-pin-button')).toBeNull();
  });
});
