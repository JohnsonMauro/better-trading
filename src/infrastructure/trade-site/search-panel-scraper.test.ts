import {afterEach, describe, expect, it} from 'vitest';
import {recommendTitle} from './search-panel-scraper';

function setForm(opts: {
  name?: string;
  category?: string;
  rarity?: string;
}): void {
  document.body.innerHTML = `
    <div class="search-panel"><div class="search-bar"><div class="search-left">
      <input value="${opts.name ?? ''}">
    </div></div></div>
    <div class="search-advanced-items">
      <div class="filter-group">
        <div class="filter-property"><input value="${opts.category ?? 'Any'}"></div>
        <div class="filter-property"><input value="${opts.rarity ?? 'Any'}"></div>
      </div>
    </div>`;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('recommendTitle', () => {
  it('prefers the free-text search name', () => {
    setForm({name: 'Headhunter', category: 'Belt', rarity: 'Unique'});
    expect(recommendTitle()).toBe('Headhunter');
  });

  it('falls back to "Category (Rarity)"', () => {
    setForm({category: 'Body Armour', rarity: 'Rare'});
    expect(recommendTitle()).toBe('Body Armour (Rare)');
  });

  it('drops the rarity when it is the null value', () => {
    setForm({category: 'Ring', rarity: 'Any'});
    expect(recommendTitle()).toBe('Ring');
  });

  it('returns an empty string when nothing is set', () => {
    setForm({});
    expect(recommendTitle()).toBe('');
  });
});
