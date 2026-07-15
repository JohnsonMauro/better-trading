import {afterEach, describe, expect, it} from 'vitest';
import {mountUi} from './host';
import type {PanelView} from './components/bt-panel';

function view(): PanelView[] {
  const element = document.createElement('div');
  element.textContent = 'BM';
  return [{id: 'bookmarks', labelKey: 'panel.tabs.bookmarks', element}];
}

afterEach(() => {
  document.body.className = '';
  document.body.innerHTML = '';
});

describe('mountUi', () => {
  it('mounts the container, panel and toggle, collapsed by default', () => {
    const ui = mountUi(view());

    expect(document.getElementById('better-trading-container')).not.toBeNull();
    expect(document.getElementById('better-trading-toggle')).not.toBeNull();
    expect(document.body.classList.contains('bt-body')).toBe(true);
    expect(ui.collapsed).toBe(true);
    expect(ui.panel.activeView).toBe('bookmarks');
  });

  it('toggles the collapsed state via the button', () => {
    mountUi(view());
    const toggle = document.getElementById('better-trading-toggle')!;

    toggle.click();
    expect(document.body.classList.contains('bt-is-collapsed')).toBe(false);

    toggle.click();
    expect(document.body.classList.contains('bt-is-collapsed')).toBe(true);
  });

  it('can start expanded', () => {
    const ui = mountUi(view(), {startCollapsed: false});
    expect(ui.collapsed).toBe(false);
  });
});
