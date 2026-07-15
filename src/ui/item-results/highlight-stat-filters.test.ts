import {afterEach, describe, expect, it} from 'vitest';
import {highlightStatFilters} from './highlight-stat-filters';
import {buildStatNeedles} from '../../domain/item-results/stat-filters';

function row(mods: string[]): HTMLElement {
  document.body.innerHTML = `<div class="row">${mods.map((m) => `<div class="explicitMod">${m}</div>`).join('')}</div>`;
  return document.querySelector('.row')!;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('highlightStatFilters', () => {
  it('adds the highlight class only to matching mods', () => {
    const el = row(['+80 to maximum Life', '+30% to Cold Resistance']);
    highlightStatFilters(el, buildStatNeedles(['# to maximum Life']));

    const mods = el.querySelectorAll('.explicitMod');
    expect(mods[0]?.classList.contains('bt-highlight-stat-filters')).toBe(true);
    expect(mods[1]?.classList.contains('bt-highlight-stat-filters')).toBe(
      false,
    );
  });

  it('does nothing with no needles', () => {
    const el = row(['+80 to maximum Life']);
    highlightStatFilters(el, []);
    expect(el.querySelector('.bt-highlight-stat-filters')).toBeNull();
  });
});
