import {afterEach, describe, expect, it} from 'vitest';
import {BtPanel, type PanelView} from './bt-panel';

function makeView(
  id: string,
  labelKey: PanelView['labelKey'],
  text: string,
): PanelView {
  const element = document.createElement('div');
  element.textContent = text;
  element.dataset.view = id;
  return {id, labelKey, element};
}

const views: PanelView[] = [
  makeView('bookmarks', 'panel.tabs.bookmarks', 'BOOKMARKS'),
  makeView('history', 'panel.tabs.history', 'HISTORY'),
];

afterEach(() => {
  document.body.innerHTML = '';
});

function mountPanel(): BtPanel {
  const panel = new BtPanel();
  panel.setViews(views);
  document.body.append(panel.mount());
  return panel;
}

describe('BtPanel', () => {
  it('renders a tab per view and shows the first view by default', () => {
    const panel = mountPanel();

    const tabs = panel.host.shadowRoot!.querySelectorAll('.bt-panel-tab');
    expect(tabs).toHaveLength(2);
    expect(tabs[0]?.textContent).toBe('Bookmarks');
    expect(panel.activeView).toBe('bookmarks');
    expect(
      panel.host.shadowRoot!.querySelector('.bt-panel-body')?.textContent,
    ).toBe('BOOKMARKS');
  });

  it('switches the visible view when a tab is clicked', () => {
    const panel = mountPanel();

    panel.host
      .shadowRoot!.querySelectorAll<HTMLButtonElement>('.bt-panel-tab')[1]!
      .click();

    expect(panel.activeView).toBe('history');
    expect(
      panel.host.shadowRoot!.querySelector('.bt-panel-body')?.textContent,
    ).toBe('HISTORY');
    const selected = panel.host.shadowRoot!.querySelector(
      '[aria-selected="true"]',
    );
    expect(selected?.textContent).toBe('History');
  });

  it('wires tab/tabpanel roles with roving tabindex', () => {
    const panel = mountPanel();
    const tabs =
      panel.host.shadowRoot!.querySelectorAll<HTMLElement>('.bt-panel-tab');
    const body = panel.host.shadowRoot!.querySelector('.bt-panel-body')!;

    expect(tabs[0]!.tabIndex).toBe(0); // selected tab is in the tab order
    expect(tabs[1]!.tabIndex).toBe(-1);
    expect(tabs[0]!.getAttribute('aria-controls')).toBe(body.id);
    expect(body.getAttribute('role')).toBe('tabpanel');
    expect(body.getAttribute('aria-labelledby')).toBe(tabs[0]!.id);
  });

  it('switches tabs with the arrow keys', () => {
    const panel = mountPanel();
    const tablist = panel.host.shadowRoot!.querySelector('[role="tablist"]')!;

    tablist.dispatchEvent(
      new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true}),
    );
    expect(panel.activeView).toBe('history');

    tablist.dispatchEvent(
      new KeyboardEvent('keydown', {key: 'Home', bubbles: true}),
    );
    expect(panel.activeView).toBe('bookmarks');
  });

  it('keeps the active tab across setViews when it still exists', () => {
    const panel = mountPanel();
    panel.host
      .shadowRoot!.querySelectorAll<HTMLButtonElement>('.bt-panel-tab')[1]!
      .click();

    panel.setViews(views);

    expect(panel.activeView).toBe('history');
  });

  it('renders a tab icon when a view supplies one', () => {
    const panel = new BtPanel();
    panel.setViews([
      {
        id: 'bookmarks',
        labelKey: 'panel.tabs.bookmarks',
        icon: 'bookmarks',
        element: document.createElement('div'),
      },
    ]);
    document.body.append(panel.mount());

    expect(
      panel.host.shadowRoot!.querySelector('.bt-panel-tab svg'),
    ).not.toBeNull();
  });

  it('shows the injected logo in the header', () => {
    const panel = new BtPanel();
    panel.logoUrl = 'chrome-extension://x/images/logo.png';
    panel.setViews(views);
    document.body.append(panel.mount());

    const logo =
      panel.host.shadowRoot!.querySelector<HTMLImageElement>('.bt-panel-logo');
    expect(logo?.src).toContain('images/logo.png');
    // Decorative: no accessible name (title carries it).
    expect(logo?.alt).toBe('');
  });

  it('fires the collapse callback from the header button', () => {
    const panel = mountPanel();
    let collapsed = 0;
    panel.collapse = () => (collapsed += 1);

    panel.host
      .shadowRoot!.querySelector<HTMLButtonElement>('.bt-panel-collapse')!
      .click();

    expect(collapsed).toBe(1);
  });
});
