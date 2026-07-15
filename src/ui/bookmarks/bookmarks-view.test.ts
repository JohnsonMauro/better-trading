import {afterEach, describe, expect, it, vi} from 'vitest';
import {
  defineBookmarksView,
  BT_BOOKMARKS_TAG,
  type BookmarksView,
  type BookmarksViewDeps,
} from './bookmarks-view';
import {InMemoryBookmarksRepository} from '../../application/bookmarks/in-memory-bookmarks-repository';
import type {BookmarksDeps} from '../../application/bookmarks/deps';
import type {BookmarkFolder} from '../../domain/bookmarks/bookmark-folder';
import type {
  Bookmark,
  SavedTradeLocation,
} from '../../domain/bookmarks/bookmark';

const LOCATION: SavedTradeLocation = {
  version: '1',
  type: 'search',
  slug: 'abc',
};

function folder(id: string, title: string): BookmarkFolder {
  return {id, title, version: '1', icon: null, archivedAt: null};
}

function trade(id: string, title: string, completed = false): Bookmark {
  return {
    id,
    title,
    location: LOCATION,
    completedAt: completed ? 'done' : null,
  };
}

function makeDeps(seed?: {
  folders?: BookmarkFolder[];
  bookmarks?: Record<string, Bookmark[]>;
  location?: SavedTradeLocation | null;
}): {
  view: BookmarksView;
  repo: InMemoryBookmarksRepository;
  opened: SavedTradeLocation[];
} {
  const repo = new InMemoryBookmarksRepository({
    ...(seed?.folders ? {folders: seed.folders} : {}),
    ...(seed?.bookmarks ? {bookmarks: seed.bookmarks} : {}),
  });
  let counter = 0;
  const bookmarks: BookmarksDeps = {
    repository: repo,
    clock: {nowUtcString: () => '2026-01-01T00:00:00Z'},
    idGenerator: {generate: () => `id-${++counter}`},
  };
  const opened: SavedTradeLocation[] = [];
  const deps: BookmarksViewDeps = {
    bookmarks,
    getCurrentLocation: () =>
      seed?.location === undefined ? LOCATION : seed.location,
    openLocation: (loc) => opened.push(loc),
    defaultVersion: () => '1',
  };

  defineBookmarksView();
  const view = document.createElement(BT_BOOKMARKS_TAG) as BookmarksView;
  document.body.append(view);
  view.configure(deps);
  return {view, repo, opened};
}

const shadow = (view: BookmarksView) => view.shadowRoot!;
const submitForm = (form: HTMLFormElement, value: string): void => {
  form.querySelector('input')!.value = value;
  form.dispatchEvent(new Event('submit', {cancelable: true, bubbles: true}));
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('BookmarksView', () => {
  it('shows the empty state with no folders', async () => {
    const {view} = makeDeps();
    await view.refresh();
    expect(shadow(view).querySelector('.bt-empty')).not.toBeNull();
  });

  it('creates a folder', async () => {
    const {view, repo} = makeDeps();
    await view.refresh();

    shadow(view)
      .querySelector<HTMLButtonElement>('.bt-toolbar button')!
      .click();
    submitForm(shadow(view).querySelector('form')!, 'Chaos recipes');

    await vi.waitFor(async () =>
      expect(await repo.findAllFolders()).toHaveLength(1),
    );
    expect((await repo.findAllFolders())[0]?.title).toBe('Chaos recipes');
    await vi.waitFor(() =>
      expect(shadow(view).querySelector('.bt-folder-title')?.textContent).toBe(
        'Chaos recipes',
      ),
    );
  });

  it('renames a folder', async () => {
    const {view, repo} = makeDeps({
      folders: [folder('f1', 'Old')],
      location: null,
    });
    await view.refresh();

    shadow(view)
      .querySelector<HTMLButtonElement>(
        '.bt-folder-actions [data-action="rename"]',
      )!
      .click();
    await vi.waitFor(() =>
      expect(
        shadow(view).querySelector('.bt-folder-header form'),
      ).not.toBeNull(),
    );
    submitForm(
      shadow(view).querySelector('.bt-folder-header form')!,
      'New name',
    );

    await vi.waitFor(async () =>
      expect((await repo.findAllFolders())[0]?.title).toBe('New name'),
    );
  });

  it('archives a folder', async () => {
    const {view, repo} = makeDeps({
      folders: [folder('f1', 'F'), folder('f2', 'G')],
      location: null,
    });
    await view.refresh();

    shadow(view)
      .querySelector<HTMLButtonElement>(
        '.bt-folder-actions [data-action="archive"]',
      )!
      .click();

    await vi.waitFor(async () => {
      const archived = (await repo.findAllFolders()).find((f) => f.id === 'f1');
      expect(archived?.archivedAt).not.toBeNull();
    });
  });

  it('reorders a folder with the move-down button (drag alternative)', async () => {
    const {view, repo} = makeDeps({
      folders: [folder('f1', 'A'), folder('f2', 'B')],
      location: null,
    });
    await view.refresh();

    shadow(view)
      .querySelectorAll<HTMLButtonElement>(
        '.bt-folder [data-action="move-down"]',
      )[0]!
      .click();

    await vi.waitFor(async () =>
      expect((await repo.findAllFolders()).map((f) => f.id)).toEqual([
        'f2',
        'f1',
      ]),
    );
  });

  it('deletes a folder after inline confirm', async () => {
    const {view, repo} = makeDeps({
      folders: [folder('f1', 'F')],
      location: null,
    });
    await view.refresh();

    shadow(view)
      .querySelector<HTMLButtonElement>(
        '.bt-folder-actions [data-action="delete"]',
      )!
      .click(); // delete → shows confirm
    await vi.waitFor(() =>
      expect(
        shadow(view).querySelector('.bt-folder-actions .bt-danger')
          ?.textContent,
      ).toBe('Confirm'),
    );
    shadow(view)
      .querySelector<HTMLButtonElement>('.bt-folder-actions .bt-danger')!
      .click();

    await vi.waitFor(async () =>
      expect(await repo.findAllFolders()).toHaveLength(0),
    );
  });

  it('expands a folder and saves the current search into it', async () => {
    const {view, repo} = makeDeps({folders: [folder('f1', 'F')]});
    await view.refresh();

    shadow(view)
      .querySelector<HTMLButtonElement>(
        '.bt-folder-actions [data-action="save-here"]',
      )!
      .click();
    await vi.waitFor(() =>
      expect(shadow(view).querySelector('.bt-trades form')).not.toBeNull(),
    );
    submitForm(shadow(view).querySelector('.bt-trades form')!, 'GG chest');

    await vi.waitFor(async () =>
      expect(await repo.findBookmarks('f1')).toHaveLength(1),
    );
    expect((await repo.findBookmarks('f1'))[0]).toMatchObject({
      title: 'GG chest',
      location: LOCATION,
    });
  });

  it('toggles trade completion and deletes a trade', async () => {
    const {view, repo} = makeDeps({
      folders: [folder('f1', 'F')],
      bookmarks: {f1: [trade('t1', 'Boots')]},
    });
    await view.refresh();

    shadow(view).querySelector<HTMLButtonElement>('.bt-caret')!.click(); // expand
    await vi.waitFor(() =>
      expect(shadow(view).querySelector('.bt-trade')).not.toBeNull(),
    );

    shadow(view)
      .querySelector<HTMLInputElement>('.bt-trade input[type=checkbox]')!
      .dispatchEvent(new Event('change'));
    await vi.waitFor(async () =>
      expect((await repo.findBookmarks('f1'))[0]?.completedAt).not.toBeNull(),
    );

    shadow(view)
      .querySelector<HTMLButtonElement>('.bt-trade .bt-danger')!
      .click();
    await vi.waitFor(async () =>
      expect(await repo.findBookmarks('f1')).toHaveLength(0),
    );
  });

  it('opens a trade location', async () => {
    const {view, opened} = makeDeps({
      folders: [folder('f1', 'F')],
      bookmarks: {f1: [trade('t1', 'Boots')]},
    });
    await view.refresh();
    shadow(view).querySelector<HTMLButtonElement>('.bt-caret')!.click();
    await vi.waitFor(() =>
      expect(shadow(view).querySelector('.bt-trade-title')).not.toBeNull(),
    );

    shadow(view).querySelector<HTMLButtonElement>('.bt-trade-title')!.click();
    expect(opened).toEqual([LOCATION]);
  });

  it('sets a folder icon via the picker', async () => {
    const {view, repo} = makeDeps({
      folders: [folder('f1', 'F')],
      location: null,
    });
    await view.refresh();

    shadow(view).querySelector<HTMLButtonElement>('.bt-icon')!.click(); // open picker
    await vi.waitFor(() =>
      expect(shadow(view).querySelector('.bt-icon-picker')).not.toBeNull(),
    );

    // First option after "No icon" is the first PoE1 icon (slayer).
    const options = shadow(view).querySelectorAll<HTMLButtonElement>(
      '.bt-icon-picker .bt-icon-option',
    );
    options[1]!.click();

    await vi.waitFor(async () =>
      expect((await repo.findAllFolders())[0]?.icon).toBe('slayer'),
    );
  });

  it('reorders folders via drag and drop', async () => {
    const {view, repo} = makeDeps({
      folders: [folder('a', 'A'), folder('b', 'B'), folder('c', 'C')],
      location: null,
    });
    await view.refresh();

    const rows = shadow(view).querySelectorAll<HTMLElement>('.bt-folder');
    rows[2]!.dispatchEvent(new Event('dragstart', {bubbles: true})); // drag C
    rows[0]!.dispatchEvent(
      new Event('drop', {bubbles: true, cancelable: true}),
    ); // onto A

    await vi.waitFor(async () => {
      const order = (await repo.findAllFolders()).map((f) => f.id);
      expect(order).toEqual(['c', 'a', 'b']);
    });
  });
});
