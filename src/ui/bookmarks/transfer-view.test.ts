import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {
  type BtTransferView,
  BT_TRANSFER_TAG,
  defineTransferView,
} from './transfer-view';
import {InMemoryBookmarksRepository} from '../../application/bookmarks/in-memory-bookmarks-repository';
import type {BookmarksDeps} from '../../application/bookmarks/deps';
import {serializeFolder} from '../../domain/bookmarks/folder-transfer';

function makeDeps(repository: InMemoryBookmarksRepository): BookmarksDeps {
  let counter = 0;
  return {
    repository,
    clock: {nowUtcString: () => 'Mon, 14 Jul 2026 22:00:00 GMT'},
    idGenerator: {generate: () => `gen-${++counter}`},
  };
}

const folderCode = serializeFolder(
  {title: 'Shared Folder', version: '1', icon: 'chaos'},
  [{title: 'Item', location: {version: '1', type: 'search', slug: 'xyz'}}],
);

function flush(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function mount(deps: BookmarksDeps, onChange = vi.fn()): BtTransferView {
  const view = document.createElement(BT_TRANSFER_TAG) as BtTransferView;
  view.configure({bookmarks: deps, onChange});
  document.body.append(view);
  return view;
}

beforeEach(() => {
  defineTransferView();
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('BtTransferView', () => {
  it('opens the import form and previews a valid folder code', () => {
    const view = mount(makeDeps(new InMemoryBookmarksRepository()));

    view
      .shadowRoot!.querySelector<HTMLButtonElement>(
        '.bt-transfer-actions button',
      )!
      .click();

    const textarea = view.shadowRoot!.querySelector('textarea')!;
    textarea.value = folderCode;
    textarea.dispatchEvent(new Event('input'));

    expect(
      view.shadowRoot!.querySelector('.bt-transfer-preview')?.textContent,
    ).toContain('Shared Folder');
    expect(view.shadowRoot!.querySelector('.bt-transfer-invalid')).toBeNull();
  });

  it('flags an invalid import code', () => {
    const view = mount(makeDeps(new InMemoryBookmarksRepository()));
    view
      .shadowRoot!.querySelector<HTMLButtonElement>(
        '.bt-transfer-actions button',
      )!
      .click();

    const textarea = view.shadowRoot!.querySelector('textarea')!;
    textarea.value = 'garbage';
    textarea.dispatchEvent(new Event('input'));

    expect(
      view.shadowRoot!.querySelector('.bt-transfer-invalid'),
    ).not.toBeNull();
    expect(
      view.shadowRoot!.querySelector<HTMLButtonElement>(
        'button[type="submit"]',
      )!.disabled,
    ).toBe(true);
  });

  it('imports the folder on submit and notifies the parent', async () => {
    const repo = new InMemoryBookmarksRepository();
    const onChange = vi.fn();
    const view = mount(makeDeps(repo), onChange);

    view
      .shadowRoot!.querySelector<HTMLButtonElement>(
        '.bt-transfer-actions button',
      )!
      .click();
    const textarea = view.shadowRoot!.querySelector('textarea')!;
    textarea.value = folderCode;
    textarea.dispatchEvent(new Event('input'));

    view
      .shadowRoot!.querySelector('form')!
      .dispatchEvent(new Event('submit', {cancelable: true}));
    await flush();

    const folders = await repo.findAllFolders();
    expect(folders.map((f) => f.title)).toEqual(['Shared Folder']);
    expect(onChange).toHaveBeenCalledTimes(1);
    // Form closes after a successful import.
    expect(view.shadowRoot!.querySelector('textarea')).toBeNull();
  });

  it('restores a backup blob and shows a success status', async () => {
    const repo = new InMemoryBookmarksRepository();
    const onChange = vi.fn();
    const view = mount(makeDeps(repo), onChange);

    // A single-section backup blob is just one folder code.
    await view.restoreFromText(folderCode);

    expect((await repo.findAllFolders()).length).toBe(1);
    expect(onChange).toHaveBeenCalled();
    const status = view.shadowRoot!.querySelector('.bt-transfer-status');
    expect(status?.getAttribute('data-kind')).toBe('success');
  });

  it('shows an error status when a backup cannot be restored', async () => {
    const repo = new InMemoryBookmarksRepository();
    const view = mount(makeDeps(repo));

    await view.restoreFromText('totally invalid');

    const status = view.shadowRoot!.querySelector('.bt-transfer-status');
    expect(status?.getAttribute('data-kind')).toBe('error');
    expect((await repo.findAllFolders()).length).toBe(0);
  });
});
