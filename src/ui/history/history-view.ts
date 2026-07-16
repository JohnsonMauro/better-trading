// `<bt-history>` — the History tab: a list of recently visited searches with an
// "open" action and a clear-all button. Wired to the history use cases via
// `configure`; DOM-free logic (recording, capping) lives in the domain.

import {BtElement} from '../components/bt-element';
import {t} from '../i18n/t';
import {relativeTime} from './relative-time';
import type {HistoryDeps} from '../../application/history/history-use-cases';
import {
  getHistory,
  clearHistory,
} from '../../application/history/history-use-cases';
import type {TradeLocationHistoryEntry} from '../../domain/trade-location/trade-location-history';

export interface HistoryViewDeps {
  readonly history: HistoryDeps;
  openEntry(entry: TradeLocationHistoryEntry): void;
  now(): number;
}

export class BtHistoryView extends BtElement {
  static override styles = `
    :host { display: block; }
    .bt-empty { color: var(--bt-gray-alt); padding: var(--bt-space-y) 0; }
    .bt-history-toolbar { display: flex; justify-content: flex-end; margin-bottom: var(--bt-space-y); }
    ul { list-style: none; margin: 0; padding: 0; }
    .bt-entry {
      display: flex; align-items: center; gap: 6px;
      border-bottom: 1px solid rgba(76,76,125,0.4);
    }
    .bt-badge { font-size: 10px; padding: 1px 4px; background: var(--bt-blue); color: var(--bt-white); }
    .bt-badge.v2 { background: var(--bt-blue-alt); }
    .bt-entry-title {
      position: relative; flex: 1 1 auto; z-index: 0; padding: 6px 7px;
      border: 0; background: none; font-family: var(--bt-font-primary);
      color: var(--bt-white); text-align: left; cursor: pointer; overflow: hidden;
    }
    .bt-entry-title::before {
      content: ''; position: absolute; inset: 0; z-index: -1; opacity: 0;
      background: linear-gradient(to right, rgba(138,86,9,0.4), rgba(138,86,9,0));
      transition: opacity 0.2s ease;
    }
    .bt-entry-title:hover::before, .bt-entry-title:focus-visible::before { opacity: 1; }
    .bt-entry-league { color: var(--bt-gray-alt); font-size: 11px; }
    .bt-entry-time { padding-right: 6px; color: var(--bt-gray-alt); font-size: 11px; }
  `;

  private deps: HistoryViewDeps | null = null;
  private entries: TradeLocationHistoryEntry[] = [];

  constructor() {
    super(BT_HISTORY_TAG);
  }

  configure(deps: HistoryViewDeps): void {
    this.deps = deps;
    void this.refresh();
  }

  async refresh(): Promise<void> {
    if (!this.deps) return;
    this.entries = await getHistory(this.deps.history);
    if (this.isMounted) this.rerender();
  }

  protected render(): void {
    const wrapper = document.createElement('div');

    if (this.entries.length === 0) {
      wrapper.append(el('p', 'bt-empty', t('history.empty')));
      this.root.append(wrapper);
      return;
    }

    const toolbar = document.createElement('div');
    toolbar.className = 'bt-history-toolbar';
    toolbar.append(
      this.button(
        t('history.clear'),
        () => void this.handleClear(),
        'bt-btn bt-btn--red',
      ),
    );
    wrapper.append(toolbar);

    const list = document.createElement('ul');
    for (const entry of this.entries) list.append(this.renderEntry(entry));
    wrapper.append(list);

    this.root.append(wrapper);
  }

  private renderEntry(entry: TradeLocationHistoryEntry): HTMLElement {
    const li = document.createElement('li');
    li.className = 'bt-entry';

    const badge = el(
      'span',
      `bt-badge v${entry.version}`,
      `PoE${entry.version}`,
    );

    const title = this.button(entry.title || t('history.untitled'), () =>
      this.deps?.openEntry(entry),
    );
    title.className = 'bt-entry-title';
    title.title = t('history.open');

    const league = el('span', 'bt-entry-league', entry.league);
    const time = el(
      'span',
      'bt-entry-time',
      this.deps ? relativeTime(entry.createdAt, this.deps.now()) : '',
    );

    li.append(badge, title, league, time);
    return li;
  }

  private async handleClear(): Promise<void> {
    if (!this.deps) return;
    await clearHistory(this.deps.history);
    await this.refresh();
  }

  private button(
    label: string,
    onClick: () => void,
    className = '',
  ): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    if (className) btn.className = className;
    btn.textContent = label;
    btn.addEventListener('click', onClick);
    return btn;
  }
}

function el(tag: string, className: string, text: string): HTMLElement {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

export const BT_HISTORY_TAG = 'bt-history';
