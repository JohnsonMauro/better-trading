// `<bt-bookmarks>` — the bookmarks manager view. Renders the folder → trade
// tree and wires every interaction to the application use cases (injected via
// `configure`, so the element itself has no knowledge of storage). Reordering
// uses the native HTML Drag and Drop API. Editing (new folder, rename, save
// search) is done with inline forms; destructive folder deletion has a two-step
// inline confirm.

import {BtElement} from '../components/bt-element';
import {t} from '../i18n/t';
import type {BookmarksDeps} from '../../application/bookmarks/deps';
import {
  createFolder,
  deleteFolder,
  reorderFolders,
  updateFolder,
  toggleFolderArchive,
} from '../../application/bookmarks/folder-use-cases';
import {
  saveBookmark,
  deleteBookmark,
  reorderBookmarks,
  toggleBookmarkCompletion,
} from '../../application/bookmarks/bookmark-use-cases';
import {exportFolder} from '../../application/bookmarks/folder-transfer';
import {
  defineTransferView,
  BT_TRANSFER_TAG,
  type BtTransferView,
} from './transfer-view';
import {
  renameFolder,
  setFolderIcon,
} from '../../domain/bookmarks/bookmark-folder';
import type {BookmarkFolder} from '../../domain/bookmarks/bookmark-folder';
import {
  folderIconsForVersion,
  type FolderIcon,
} from '../../domain/bookmarks/folder-icon';
import type {
  Bookmark,
  SavedTradeLocation,
} from '../../domain/bookmarks/bookmark';
import type {TradeSiteVersion} from '../../domain/trade-location/trade-site-version';
import {moveBefore} from './reorder-dnd';

export interface BookmarksViewDeps {
  readonly bookmarks: BookmarksDeps;
  // Current trade search, or null when the page isn't on a saveable search.
  getCurrentLocation(): SavedTradeLocation | null;
  openLocation(location: SavedTradeLocation): void;
  defaultVersion(): TradeSiteVersion;
  // Resolves a folder icon id to an image URL (runtime.getURL). Optional so the
  // view is testable without the extension API; falls back to a text label.
  iconUrl?(icon: FolderIcon): string;
}

export class BookmarksView extends BtElement {
  static override styles = `
    :host { display: block; }
    .bt-toolbar { margin-bottom: var(--bt-space-y); }
    .bt-empty { color: var(--bt-gray-alt); padding: var(--bt-space-y) 0; }
    ul { list-style: none; margin: 0; padding: 0; }
    button {
      font: inherit; color: var(--bt-beige); background: var(--bt-gray);
      border: 1px solid var(--bt-gray-alt); border-radius: var(--bt-radius);
      padding: 3px 8px; cursor: pointer; min-height: 24px;
    }
    button:hover { color: var(--bt-white); }
    button:focus-visible { outline: 2px solid var(--bt-beige); outline-offset: 1px; }
    .bt-folder-actions button, .bt-trade button.bt-danger { min-width: 24px; }
    /* Accessible name for icon-only buttons, hidden but present in the a11y tree. */
    .bt-visually-hidden {
      position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
      overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0;
    }
    button.bt-link { background: none; border: none; padding: 0; color: var(--bt-beige); text-align: left; }
    button.bt-danger { border-color: var(--bt-red-alt); }
    input { font: inherit; color: var(--bt-white); background: var(--bt-black);
      border: 1px solid var(--bt-gray-alt); border-radius: var(--bt-radius); padding: 3px 6px; }
    .bt-folder { border: 1px solid var(--bt-gray); border-radius: var(--bt-radius); margin-bottom: 4px; }
    .bt-folder[data-archived='true'] { opacity: 0.6; }
    .bt-folder-header { display: flex; align-items: center; gap: 6px; padding: 5px 6px; }
    .bt-caret { width: 16px; background: none; border: none; padding: 0; }
    .bt-badge { font-size: 10px; padding: 1px 4px; border-radius: 2px; background: var(--bt-blue); color: var(--bt-white); }
    .bt-badge.v2 { background: var(--bt-blue-alt); }
    .bt-folder-title { flex: 1; font-weight: bold; }
    .bt-count { color: var(--bt-gray-alt); font-size: 11px; }
    .bt-folder-actions { display: flex; gap: 3px; }
    .bt-trades { padding: 0 6px 6px 22px; }
    .bt-trade { display: flex; align-items: center; gap: 6px; padding: 3px 0; }
    .bt-trade-title { flex: 1; }
    .bt-trade[data-completed='true'] .bt-trade-title { text-decoration: line-through; color: var(--bt-gray-alt); }
    .bt-form { display: flex; gap: 4px; margin: 4px 0; }
    .bt-form input { flex: 1; }
    [draggable='true'] { cursor: grab; }
    .bt-icon { width: 22px; height: 22px; padding: 0; background: none; border: 1px dashed var(--bt-gray-alt); border-radius: var(--bt-radius); display: inline-flex; align-items: center; justify-content: center; }
    .bt-icon img { width: 20px; height: 20px; }
    .bt-icon-picker { display: grid; grid-template-columns: repeat(8, 1fr); gap: 3px; padding: 6px; }
    .bt-icon-option { width: 26px; height: 26px; padding: 2px; }
    .bt-icon-option img { width: 100%; height: 100%; }
    .bt-export { padding: 6px; }
    .bt-export-code { width: 100%; min-height: 44px; resize: vertical; font: inherit;
      color: var(--bt-white); background: var(--bt-black); border: 1px solid var(--bt-gray-alt); border-radius: var(--bt-radius); padding: 4px 6px; }
    .bt-export-actions { display: flex; gap: 4px; margin-top: 4px; }
  `;

  private deps: BookmarksViewDeps | null = null;
  private folders: BookmarkFolder[] = [];
  private readonly tradesByFolder = new Map<string, Bookmark[]>();
  private readonly expanded = new Set<string>();

  private newFolderOpen = false;
  private renamingFolderId: string | null = null;
  private confirmDeleteFolderId: string | null = null;
  private savingTradeFolderId: string | null = null;
  private pickingIconFolderId: string | null = null;
  private exportingFolderId: string | null = null;
  private exportString = '';

  private dragFolderId: string | null = null;
  private dragTrade: {folderId: string; id: string} | null = null;

  // Persistent so bookmarks-tree re-renders don't reset the transfer UI state.
  private transferView: BtTransferView | null = null;

  configure(deps: BookmarksViewDeps): void {
    this.deps = deps;

    defineTransferView();
    const transfer = document.createElement(BT_TRANSFER_TAG) as BtTransferView;
    transfer.configure({
      bookmarks: deps.bookmarks,
      onChange: () => void this.refresh(),
    });
    this.transferView = transfer;

    void this.refresh();
  }

  async refresh(): Promise<void> {
    if (!this.deps) return;
    this.folders = await this.deps.bookmarks.repository.findAllFolders();
    for (const id of this.expanded) await this.loadTrades(id);
    if (this.isConnected) this.rerender();
  }

  private async loadTrades(folderId: string): Promise<void> {
    if (!this.deps) return;
    this.tradesByFolder.set(
      folderId,
      await this.deps.bookmarks.repository.findBookmarks(folderId),
    );
  }

  protected render(): void {
    const wrapper = document.createElement('div');
    wrapper.className = 'bt-bookmarks';
    wrapper.append(this.renderToolbar());

    if (this.folders.length === 0 && !this.newFolderOpen) {
      wrapper.append(
        el('p', {className: 'bt-empty', text: t('bookmarks.empty')}),
      );
    } else {
      const list = document.createElement('ul');
      for (const folder of this.folders) list.append(this.renderFolder(folder));
      wrapper.append(list);
    }

    // Persistent import/backup controls (state survives tree re-renders).
    if (this.transferView) wrapper.append(this.transferView);

    this.root.append(wrapper);
  }

  private renderToolbar(): HTMLElement {
    const toolbar = document.createElement('div');
    toolbar.className = 'bt-toolbar';

    if (this.newFolderOpen) {
      toolbar.append(
        this.renderInlineForm(
          t('bookmarks.folder-name'),
          '',
          (title) => void this.handleCreateFolder(title),
          () => {
            this.newFolderOpen = false;
            this.rerender();
          },
        ),
      );
    } else {
      toolbar.append(
        button(t('bookmarks.new-folder'), () => {
          this.newFolderOpen = true;
          this.rerender();
        }),
      );
    }

    return toolbar;
  }

  private renderFolder(folder: BookmarkFolder): HTMLElement {
    const li = document.createElement('li');
    li.className = 'bt-folder';
    li.dataset.archived = String(folder.archivedAt !== null);
    li.draggable = true;
    this.wireFolderDnd(li, folder.id);

    li.append(this.renderFolderHeader(folder));
    if (this.pickingIconFolderId === folder.id)
      li.append(this.renderIconPicker(folder));
    if (this.exportingFolderId === folder.id)
      li.append(this.renderExportPanel());
    if (this.expanded.has(folder.id)) li.append(this.renderTrades(folder));

    return li;
  }

  private renderExportPanel(): HTMLElement {
    const panel = document.createElement('div');
    panel.className = 'bt-export';

    const textarea = document.createElement('textarea');
    textarea.readOnly = true;
    textarea.className = 'bt-export-code';
    textarea.value = this.exportString;
    textarea.title = t('bookmarks.export.helper');
    textarea.setAttribute('aria-label', t('bookmarks.export.title'));

    const actions = document.createElement('div');
    actions.className = 'bt-export-actions';
    const copy = button(t('bookmarks.export.copy'), () => {
      textarea.select();
      void navigator.clipboard?.writeText(this.exportString);
    });
    const close = button(t('bookmarks.export.close'), () => {
      this.exportingFolderId = null;
      this.exportString = '';
      this.rerender();
    });
    actions.append(copy, close);

    panel.append(textarea, actions);
    return panel;
  }

  private renderFolderHeader(folder: BookmarkFolder): HTMLElement {
    const header = document.createElement('div');
    header.className = 'bt-folder-header';

    const expanded = this.expanded.has(folder.id);
    const caret = button(
      expanded ? '▾' : '▸',
      () => void this.toggleExpand(folder.id),
      {
        iconLabel: folder.title || '(untitled)',
        action: 'toggle',
      },
    );
    caret.className = 'bt-caret';
    caret.setAttribute('aria-expanded', String(expanded));

    const icon = this.renderFolderIcon(folder);
    const badge = el('span', {
      className: `bt-badge v${folder.version}`,
      text: `PoE${folder.version}`,
    });

    const titleNode =
      this.renamingFolderId === folder.id
        ? this.renderInlineForm(
            t('bookmarks.folder-name'),
            folder.title,
            (title) => void this.handleRename(folder, title),
            () => {
              this.renamingFolderId = null;
              this.rerender();
            },
          )
        : el('span', {
            className: 'bt-folder-title',
            text: folder.title || '(untitled)',
          });

    const count = el('span', {
      className: 'bt-count',
      text: t('bookmarks.trade-count', {
        count: this.tradesByFolder.get(folder.id)?.length ?? 0,
      }),
    });

    header.append(
      caret,
      icon,
      badge,
      titleNode,
      count,
      this.renderFolderActions(folder),
    );
    return header;
  }

  private renderFolderIcon(folder: BookmarkFolder): HTMLElement {
    const slot = button('', () => this.toggleIconPicker(folder.id), {
      title: t('bookmarks.pick-icon'),
      className: 'bt-icon',
      action: 'pick-icon',
    });
    // The image/glyph is decorative; the button's name comes from aria-label.
    slot.setAttribute('aria-label', t('bookmarks.pick-icon'));
    slot.setAttribute(
      'aria-expanded',
      String(this.pickingIconFolderId === folder.id),
    );
    const url =
      folder.icon && this.deps?.iconUrl ? this.deps.iconUrl(folder.icon) : null;
    if (url) {
      const img = document.createElement('img');
      img.src = url;
      img.alt = '';
      slot.append(img);
    } else {
      const glyph = document.createElement('span');
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = folder.icon ? '◆' : '◇';
      slot.append(glyph);
    }
    return slot;
  }

  private renderIconPicker(folder: BookmarkFolder): HTMLElement {
    const picker = document.createElement('div');
    picker.className = 'bt-icon-picker';

    const clear = button(
      t('bookmarks.clear-icon'),
      () => void this.handleSetIcon(folder, null),
      {
        className: 'bt-icon-option',
      },
    );
    picker.append(clear);

    for (const info of folderIconsForVersion(folder.version)) {
      const option = button(
        '',
        () => void this.handleSetIcon(folder, info.id),
        {
          title: info.id,
          className: 'bt-icon-option',
        },
      );
      if (this.deps?.iconUrl) {
        const img = document.createElement('img');
        img.src = this.deps.iconUrl(info.id);
        img.alt = info.id;
        option.append(img);
      } else {
        option.textContent = info.id;
      }
      picker.append(option);
    }
    return picker;
  }

  private renderFolderActions(folder: BookmarkFolder): HTMLElement {
    const actions = document.createElement('div');
    actions.className = 'bt-folder-actions';

    if (this.deps?.getCurrentLocation()) {
      actions.append(
        button(
          '＋',
          () => {
            this.savingTradeFolderId = folder.id;
            this.expanded.add(folder.id);
            void this.toggleExpand(folder.id, true);
          },
          {iconLabel: t('bookmarks.save-here'), action: 'save-here'},
        ),
      );
    }

    // Keyboard/no-drag alternative to reordering (WCAG 2.5.7).
    actions.append(
      button('↑', () => void this.handleMoveFolder(folder.id, -1), {
        iconLabel: t('bookmarks.move-up'),
        action: 'move-up',
      }),
      button('↓', () => void this.handleMoveFolder(folder.id, 1), {
        iconLabel: t('bookmarks.move-down'),
        action: 'move-down',
      }),
    );

    actions.append(
      button(
        '✎',
        () => {
          this.renamingFolderId = folder.id;
          this.rerender();
        },
        {iconLabel: t('bookmarks.rename'), action: 'rename'},
      ),
    );

    actions.append(
      button('⤓', () => void this.handleExportFolder(folder.id), {
        iconLabel: t('bookmarks.export-folder'),
        action: 'export',
      }),
    );

    actions.append(
      button(
        folder.archivedAt ? '⊙' : '⊘',
        () => void this.handleToggleArchive(folder.id),
        {
          iconLabel: folder.archivedAt
            ? t('bookmarks.unarchive')
            : t('bookmarks.archive'),
          action: 'archive',
        },
      ),
    );

    if (this.confirmDeleteFolderId === folder.id) {
      const confirm = button(
        t('bookmarks.confirm'),
        () => void this.handleDeleteFolder(folder.id),
        {className: 'bt-danger', action: 'confirm-delete'},
      );
      actions.append(confirm);
    } else {
      actions.append(
        button(
          '🗑',
          () => {
            this.confirmDeleteFolderId = folder.id;
            this.rerender();
          },
          {
            iconLabel: t('bookmarks.delete'),
            className: 'bt-danger',
            action: 'delete',
          },
        ),
      );
    }

    return actions;
  }

  private renderTrades(folder: BookmarkFolder): HTMLElement {
    const section = document.createElement('div');
    section.className = 'bt-trades';

    if (this.savingTradeFolderId === folder.id) {
      section.append(
        this.renderInlineForm(
          t('bookmarks.trade-title'),
          '',
          (title) => void this.handleSaveTrade(folder.id, title),
          () => {
            this.savingTradeFolderId = null;
            this.rerender();
          },
        ),
      );
    }

    const trades = this.tradesByFolder.get(folder.id) ?? [];
    if (trades.length === 0) {
      section.append(
        el('p', {className: 'bt-empty', text: t('bookmarks.no-trades')}),
      );
      return section;
    }

    const list = document.createElement('ul');
    for (const trade of trades) list.append(this.renderTrade(folder.id, trade));
    section.append(list);
    return section;
  }

  private renderTrade(folderId: string, trade: Bookmark): HTMLElement {
    const li = document.createElement('li');
    li.className = 'bt-trade';
    li.dataset.completed = String(trade.completedAt !== null);
    li.draggable = true;
    this.wireTradeDnd(li, folderId, trade.id);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = trade.completedAt !== null;
    checkbox.setAttribute('aria-label', trade.title || '(untitled)');
    checkbox.addEventListener(
      'change',
      () => void this.handleToggleComplete(folderId, trade.id),
    );

    const title = button(trade.title || '(untitled)', () =>
      this.deps?.openLocation(trade.location),
    );
    title.className = 'bt-link bt-trade-title';
    title.title = t('bookmarks.open');

    const moveUp = button(
      '↑',
      () => void this.handleMoveTrade(folderId, trade.id, -1),
      {
        iconLabel: t('bookmarks.move-up'),
        action: 'move-up',
      },
    );
    const moveDown = button(
      '↓',
      () => void this.handleMoveTrade(folderId, trade.id, 1),
      {
        iconLabel: t('bookmarks.move-down'),
        action: 'move-down',
      },
    );

    const remove = button(
      '🗑',
      () => void this.handleDeleteTrade(folderId, trade.id),
      {
        iconLabel: t('bookmarks.delete'),
        className: 'bt-danger',
        action: 'delete',
      },
    );

    li.append(checkbox, title, moveUp, moveDown, remove);
    return li;
  }

  private renderInlineForm(
    placeholder: string,
    initialValue: string,
    onSave: (value: string) => void,
    onCancel: () => void,
  ): HTMLElement {
    const form = document.createElement('form');
    form.className = 'bt-form';

    const input = document.createElement('input');
    input.placeholder = placeholder;
    // Placeholders are not a reliable accessible name; label the field too.
    input.setAttribute('aria-label', placeholder);
    input.value = initialValue;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = input.value.trim();
      if (value) onSave(value);
    });

    form.append(
      input,
      submit(t('bookmarks.save')),
      button(t('bookmarks.cancel'), onCancel),
    );
    queueMicrotask(() => input.focus());
    return form;
  }

  // ── actions ──────────────────────────────────────────────────────────────

  private async handleCreateFolder(title: string): Promise<void> {
    if (!this.deps) return;
    await createFolder(this.deps.bookmarks, {
      title,
      version: this.deps.defaultVersion(),
    });
    this.newFolderOpen = false;
    await this.refresh();
  }

  private async handleRename(
    folder: BookmarkFolder,
    title: string,
  ): Promise<void> {
    if (!this.deps) return;
    await updateFolder(this.deps.bookmarks, renameFolder(folder, title));
    this.renamingFolderId = null;
    await this.refresh();
  }

  private async handleExportFolder(folderId: string): Promise<void> {
    if (!this.deps) return;
    this.exportString =
      (await exportFolder(this.deps.bookmarks, folderId)) ?? '';
    this.exportingFolderId = folderId;
    this.rerender();
  }

  private toggleIconPicker(folderId: string): void {
    this.pickingIconFolderId =
      this.pickingIconFolderId === folderId ? null : folderId;
    this.rerender();
  }

  private async handleSetIcon(
    folder: BookmarkFolder,
    icon: FolderIcon | null,
  ): Promise<void> {
    if (!this.deps) return;
    await updateFolder(this.deps.bookmarks, setFolderIcon(folder, icon));
    this.pickingIconFolderId = null;
    await this.refresh();
  }

  private async handleToggleArchive(folderId: string): Promise<void> {
    if (!this.deps) return;
    await toggleFolderArchive(this.deps.bookmarks, folderId);
    await this.refresh();
  }

  private async handleDeleteFolder(folderId: string): Promise<void> {
    if (!this.deps) return;
    await deleteFolder(this.deps.bookmarks, folderId);
    this.confirmDeleteFolderId = null;
    this.expanded.delete(folderId);
    this.tradesByFolder.delete(folderId);
    await this.refresh();
  }

  private async toggleExpand(
    folderId: string,
    forceOpen = false,
  ): Promise<void> {
    if (this.expanded.has(folderId) && !forceOpen) {
      this.expanded.delete(folderId);
    } else {
      this.expanded.add(folderId);
      await this.loadTrades(folderId);
    }
    this.rerender();
  }

  private async handleSaveTrade(
    folderId: string,
    title: string,
  ): Promise<void> {
    if (!this.deps) return;
    const location = this.deps.getCurrentLocation();
    if (!location) return;
    await saveBookmark(this.deps.bookmarks, folderId, {title, location});
    this.savingTradeFolderId = null;
    await this.loadTrades(folderId);
    this.rerender();
  }

  private async handleToggleComplete(
    folderId: string,
    tradeId: string,
  ): Promise<void> {
    if (!this.deps) return;
    await toggleBookmarkCompletion(this.deps.bookmarks, folderId, tradeId);
    await this.loadTrades(folderId);
    this.rerender();
  }

  private async handleDeleteTrade(
    folderId: string,
    tradeId: string,
  ): Promise<void> {
    if (!this.deps) return;
    await deleteBookmark(this.deps.bookmarks, folderId, tradeId);
    await this.loadTrades(folderId);
    this.rerender();
  }

  // ── drag & drop ──────────────────────────────────────────────────────────

  private wireFolderDnd(row: HTMLElement, folderId: string): void {
    row.addEventListener('dragstart', (event) => {
      event.stopPropagation();
      this.dragFolderId = folderId;
      event.dataTransfer?.setData('text/plain', folderId);
    });
    row.addEventListener('dragover', (event) => event.preventDefault());
    row.addEventListener('drop', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (this.dragFolderId && this.dragFolderId !== folderId)
        void this.handleReorderFolders(this.dragFolderId, folderId);
      this.dragFolderId = null;
    });
  }

  private wireTradeDnd(
    row: HTMLElement,
    folderId: string,
    tradeId: string,
  ): void {
    row.addEventListener('dragstart', (event) => {
      event.stopPropagation();
      this.dragTrade = {folderId, id: tradeId};
      event.dataTransfer?.setData('text/plain', tradeId);
    });
    row.addEventListener('dragover', (event) => event.preventDefault());
    row.addEventListener('drop', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const drag = this.dragTrade;
      if (drag && drag.folderId === folderId && drag.id !== tradeId) {
        void this.handleReorderTrades(folderId, drag.id, tradeId);
      }
      this.dragTrade = null;
    });
  }

  private async handleReorderFolders(
    draggedId: string,
    targetId: string,
  ): Promise<void> {
    if (!this.deps) return;
    const order = moveBefore(
      this.folders.map((folder) => folder.id),
      draggedId,
      targetId,
    );
    await reorderFolders(this.deps.bookmarks, order);
    await this.refresh();
  }

  private async handleReorderTrades(
    folderId: string,
    draggedId: string,
    targetId: string,
  ): Promise<void> {
    if (!this.deps) return;
    const trades = this.tradesByFolder.get(folderId) ?? [];
    const order = moveBefore(
      trades.map((trade) => trade.id),
      draggedId,
      targetId,
    );
    await reorderBookmarks(this.deps.bookmarks, folderId, order);
    await this.loadTrades(folderId);
    this.rerender();
  }

  // Keyboard/no-drag reordering: swap a folder with its neighbour (WCAG 2.5.7).
  private async handleMoveFolder(
    folderId: string,
    delta: number,
  ): Promise<void> {
    if (!this.deps) return;
    const order = swap(
      this.folders.map((folder) => folder.id),
      folderId,
      delta,
    );
    if (!order) return;
    await reorderFolders(this.deps.bookmarks, order);
    await this.refresh();
  }

  private async handleMoveTrade(
    folderId: string,
    tradeId: string,
    delta: number,
  ): Promise<void> {
    if (!this.deps) return;
    const trades = this.tradesByFolder.get(folderId) ?? [];
    const order = swap(
      trades.map((trade) => trade.id),
      tradeId,
      delta,
    );
    if (!order) return;
    await reorderBookmarks(this.deps.bookmarks, folderId, order);
    await this.loadTrades(folderId);
    this.rerender();
  }
}

// Returns a new id order with `id` moved by `delta` (±1), or null if the move
// would fall off either end.
function swap(ids: string[], id: string, delta: number): string[] | null {
  const from = ids.indexOf(id);
  const to = from + delta;
  if (from === -1 || to < 0 || to >= ids.length) return null;
  const next = [...ids];
  const moved = next[from]!;
  next[from] = next[to]!;
  next[to] = moved;
  return next;
}

// ── tiny DOM helpers ─────────────────────────────────────────────────────────

function el(
  tag: string,
  opts: {className?: string; text?: string},
): HTMLElement {
  const node = document.createElement(tag);
  if (opts.className) node.className = opts.className;
  if (opts.text !== undefined) node.textContent = opts.text;
  return node;
}

interface ButtonOptions {
  title?: string;
  className?: string;
  // For icon-only buttons: the glyph (`label`) is hidden from assistive tech and
  // this text becomes the accessible name (visually hidden, but part of the name
  // — more robust and translatable than aria-label).
  iconLabel?: string;
  // Stable hook for tests/automation, independent of button order.
  action?: string;
}

function button(
  label: string,
  onClick: () => void,
  opts: ButtonOptions = {},
): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  if (opts.iconLabel) {
    const glyph = document.createElement('span');
    glyph.setAttribute('aria-hidden', 'true');
    glyph.textContent = label;
    const name = document.createElement('span');
    name.className = 'bt-visually-hidden';
    name.textContent = opts.iconLabel;
    btn.append(glyph, name);
    if (!opts.title) btn.title = opts.iconLabel;
  } else {
    btn.textContent = label;
  }
  if (opts.title) btn.title = opts.title;
  if (opts.className) btn.className = opts.className;
  if (opts.action) btn.dataset.action = opts.action;
  btn.addEventListener('click', onClick);
  return btn;
}

function submit(label: string): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'submit';
  btn.textContent = label;
  return btn;
}

export const BT_BOOKMARKS_TAG = 'bt-bookmarks';

export function defineBookmarksView(): void {
  if (!customElements.get(BT_BOOKMARKS_TAG))
    customElements.define(BT_BOOKMARKS_TAG, BookmarksView);
}
