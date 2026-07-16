// `<bt-transfer>` — folder import + full-library backup controls for the
// Bookmarks tab. Ported from the legacy folder-import and backup pods. Owns its
// own state (import form open/preview, status) so the parent bookmarks view can
// re-render its tree without collapsing this. On a successful import/restore it
// calls `onChange` so the parent reloads the folder list.

import {BtElement} from '../components/bt-element';
import {t} from '../i18n/t';
import type {BookmarksDeps} from '../../application/bookmarks/deps';
import {importFolder} from '../../application/bookmarks/folder-transfer';
import {
  generateBackup,
  restoreBackup,
} from '../../application/bookmarks/backup';
import {deserializeFolder} from '../../domain/bookmarks/folder-transfer';
import type {DeserializedFolder} from '../../domain/bookmarks/folder-transfer';

const BACKUP_FILENAME = 'poe-better-trading-backup.txt';

export interface TransferViewDeps {
  readonly bookmarks: BookmarksDeps;
  onChange(): void;
}

export class BtTransferView extends BtElement {
  static override styles = `
    :host { display: block; margin-top: var(--bt-space-y); border-top: 1px solid var(--bt-gray); padding-top: var(--bt-space-y); }
    .bt-transfer-title { margin: 0 0 4px; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: var(--bt-gray-alt); }
    .bt-transfer-actions { display: flex; flex-wrap: wrap; gap: 5px; }
    /* File-restore control is a <label> wrapping a hidden input; style it like a
       gold button to match the others. */
    .bt-file {
      display: inline-flex; justify-content: center; align-items: center;
      height: 32px; padding: 0 10px; border: 1px solid var(--bt-gold-alt);
      background-color: var(--bt-gold); color: var(--bt-white);
      font-family: var(--bt-font-primary); font-size: 13px; cursor: pointer;
      transition: background-color 0.2s ease;
    }
    .bt-file:hover { background-color: #6f4508; }
    .bt-file input { display: none; }
    .bt-transfer-form { margin-top: 5px; display: flex; flex-direction: column; gap: 5px; }
    textarea { font: inherit; width: 100%; min-height: 48px; resize: vertical;
      color: var(--bt-white); background: var(--bt-black); border: 1px solid var(--bt-gray-alt); padding: 4px 6px; }
    .bt-transfer-preview { color: var(--bt-green-alt); font-size: 12px; }
    .bt-transfer-invalid { color: var(--bt-red-alt); font-size: 12px; }
    .bt-transfer-status { margin-top: 5px; }
  `;

  private deps: TransferViewDeps | null = null;
  private importOpen = false;
  private importValue = '';
  private preview: DeserializedFolder | null = null;
  private invalid = false;
  private status: {kind: 'success' | 'error'; text: string} | null = null;

  constructor() {
    super(BT_TRANSFER_TAG);
  }

  configure(deps: TransferViewDeps): void {
    this.deps = deps;
    if (this.isMounted) this.rerender();
  }

  protected render(): void {
    const wrapper = document.createElement('div');

    wrapper.append(
      el('h3', 'bt-transfer-title', t('bookmarks.backup.title')),
      this.renderActions(),
    );
    if (this.importOpen) wrapper.append(this.renderImportForm());
    if (this.status) wrapper.append(this.renderStatus());

    this.root.append(wrapper);
  }

  private renderActions(): HTMLElement {
    const actions = document.createElement('div');
    actions.className = 'bt-transfer-actions';

    actions.append(
      button(
        t('bookmarks.import-folder'),
        () => {
          this.importOpen = !this.importOpen;
          this.status = null;
          this.rerender();
        },
        'bt-btn bt-btn--gold',
      ),
      button(
        t('bookmarks.backup.save-file'),
        () => void this.handleSaveFile(),
        'bt-btn bt-btn--gold',
      ),
      this.renderRestoreControl(),
    );
    return actions;
  }

  private renderRestoreControl(): HTMLElement {
    const label = document.createElement('label');
    label.className = 'bt-file';
    label.textContent = t('bookmarks.backup.restore-file');

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'text/plain';
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (file) void this.handleRestoreFile(file);
    });
    label.append(input);
    return label;
  }

  private renderImportForm(): HTMLElement {
    const form = document.createElement('form');
    form.className = 'bt-transfer-form';

    const textarea = document.createElement('textarea');
    textarea.placeholder = t('bookmarks.import.label');
    textarea.setAttribute('aria-label', t('bookmarks.import.label'));
    textarea.value = this.importValue;
    textarea.addEventListener('input', () => this.handleImportInput(textarea));

    form.append(textarea);
    if (this.preview) form.append(this.renderPreview(this.preview));
    else if (this.invalid)
      form.append(
        el('div', 'bt-transfer-invalid', t('bookmarks.import.invalid')),
      );

    const save = submit(t('bookmarks.save'));
    save.disabled = !this.preview;
    form.append(save);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      void this.handleImportSubmit();
    });
    queueMicrotask(() => textarea.focus());
    return form;
  }

  private renderPreview(preview: DeserializedFolder): HTMLElement {
    return el(
      'div',
      'bt-transfer-preview',
      t('bookmarks.import.preview', {
        name: preview.folder.title,
        count: preview.bookmarks.length,
      }),
    );
  }

  private renderStatus(): HTMLElement {
    const status = this.status!;
    const variant =
      status.kind === 'success' ? 'bt-alert--success' : 'bt-alert--alert';
    const node = el(
      'div',
      `bt-transfer-status bt-alert ${variant}`,
      status.text,
    );
    node.dataset.kind = status.kind;
    node.setAttribute('role', 'status');
    return node;
  }

  private handleImportInput(textarea: HTMLTextAreaElement): void {
    this.importValue = textarea.value;
    const trimmed = this.importValue.trim();
    this.preview = trimmed ? deserializeFolder(trimmed) : null;
    this.invalid = trimmed.length > 0 && this.preview === null;
    this.rerender();
  }

  private async handleImportSubmit(): Promise<void> {
    if (!this.deps || !this.preview) return;
    const created = await importFolder(
      this.deps.bookmarks,
      this.importValue.trim(),
    );
    this.resetImport();
    if (created) this.deps.onChange();
    this.rerender();
  }

  private async handleSaveFile(): Promise<void> {
    if (!this.deps) return;
    const dataString = await generateBackup(this.deps.bookmarks);
    downloadTextFile(BACKUP_FILENAME, dataString);
  }

  private async handleRestoreFile(file: File): Promise<void> {
    const text = await file.text();
    await this.restoreFromText(text);
  }

  // Separate seam so the restore logic is testable without a File/FileReader.
  async restoreFromText(text: string): Promise<void> {
    if (!this.deps) return;
    const ok = await restoreBackup(this.deps.bookmarks, text);
    this.status = ok
      ? {kind: 'success', text: t('bookmarks.backup.restore-success')}
      : {kind: 'error', text: t('bookmarks.backup.restore-error')};
    if (ok) this.deps.onChange();
    this.rerender();
  }

  private resetImport(): void {
    this.importOpen = false;
    this.importValue = '';
    this.preview = null;
    this.invalid = false;
  }
}

function el(tag: string, className: string, text: string): HTMLElement {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function button(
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

function submit(label: string): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'submit';
  btn.className = 'bt-btn bt-btn--gold';
  btn.textContent = label;
  return btn;
}

function downloadTextFile(filename: string, text: string): void {
  // Guard: createObjectURL is unavailable in some test/headless contexts.
  if (typeof URL.createObjectURL !== 'function') return;
  const blob = new Blob([text], {type: 'text/plain'});
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export const BT_TRANSFER_TAG = 'bt-transfer';
