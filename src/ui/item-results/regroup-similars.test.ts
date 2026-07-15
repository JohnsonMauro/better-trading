import {afterEach, describe, expect, it} from 'vitest';
import {regroupSimilar} from './regroup-similars';

const label = (count: number): string => `${count} similar results`;

// Builds a result row with the fields the hash is derived from.
function makeRow(
  id: string,
  seller: string,
  item: string,
  price: string,
): HTMLElement {
  const row = document.createElement('div');
  row.className = 'row';
  row.dataset.id = id;
  row.innerHTML = `
    <div class="profile-link"><a href="/account/view-profile/${seller}"></a></div>
    <div class="itemHeader">${item}</div>
    <div class="price">${price}</div>
    <div class="details"><div class="btns"></div></div>`;
  return row;
}

function resultset(rows: HTMLElement[]): HTMLElement {
  const set = document.createElement('div');
  set.className = 'resultset';
  rows.forEach((row) => set.append(row));
  document.body.append(set);
  return set;
}

// Runs the enhancer over each row the way the observer would, marking enhanced.
function enhanceAll(rows: HTMLElement[]): void {
  for (const row of rows) {
    regroupSimilar(row, label);
    row.toggleAttribute('bt-enhanced', true);
  }
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('regroupSimilar', () => {
  it('groups a duplicate under the original with a labelled toggle button', () => {
    const a = makeRow('a', 'seller1', 'Rare Ring', '1 chaos');
    const b = makeRow('b', 'seller1', 'Rare Ring', '1 chaos');
    resultset([a, b]);

    enhanceAll([a, b]);

    const button = a.querySelector<HTMLButtonElement>('.bt-group-button');
    expect(button).not.toBeNull();
    expect(button?.textContent).toBe('1 similar results');
    expect(b.getAttribute('bt-regroup-state')).toBe('hidden');
    expect(a.hasAttribute('bt-regroup-state')).toBe(false); // the original stays visible
  });

  it('does not group results that differ', () => {
    const a = makeRow('a', 'seller1', 'Rare Ring', '1 chaos');
    const b = makeRow('b', 'seller2', 'Rare Ring', '5 chaos');
    resultset([a, b]);

    enhanceAll([a, b]);

    expect(a.querySelector('.bt-group-button')).toBeNull();
    expect(b.getAttribute('bt-regroup-state')).toBeNull();
  });

  it('counts three-in-a-row and toggles visibility', () => {
    const rows = [
      makeRow('a', 'seller1', 'Rare Ring', '1 chaos'),
      makeRow('b', 'seller1', 'Rare Ring', '1 chaos'),
      makeRow('c', 'seller1', 'Rare Ring', '1 chaos'),
    ];
    resultset(rows);
    enhanceAll(rows);

    const button =
      rows[0]!.querySelector<HTMLButtonElement>('.bt-group-button')!;
    expect(button.textContent).toBe('2 similar results');

    button.click(); // reveal
    expect(rows[1]!.getAttribute('bt-regroup-state')).toBe('visible');
    expect(rows[2]!.getAttribute('bt-regroup-state')).toBe('visible');

    button.click(); // hide again
    expect(rows[1]!.getAttribute('bt-regroup-state')).toBe('hidden');
    expect(rows[2]!.getAttribute('bt-regroup-state')).toBe('hidden');
  });
});
