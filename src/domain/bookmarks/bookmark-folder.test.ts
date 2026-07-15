import {describe, expect, it} from 'vitest';
import {
  createFolder,
  isArchived,
  renameFolder,
  setFolderIcon,
  toggleArchive,
} from './bookmark-folder';
import type {Clock} from '../shared/clock';

const FIXED_TIME = 'Mon, 14 Jul 2026 22:00:00 GMT';
const clock: Clock = {nowUtcString: () => FIXED_TIME};

describe('bookmark-folder', () => {
  it('creates an unarchived folder with no icon by default', () => {
    const folder = createFolder({id: 'f1', title: 'Leveling', version: '1'});

    expect(folder).toEqual({
      id: 'f1',
      title: 'Leveling',
      version: '1',
      icon: null,
      archivedAt: null,
    });
    expect(isArchived(folder)).toBe(false);
  });

  it('accepts an initial icon', () => {
    const folder = createFolder({
      id: 'f1',
      title: 'Currency',
      version: '2',
      icon: 'poe2-divine',
    });
    expect(folder.icon).toBe('poe2-divine');
  });

  it('renames and re-icons immutably', () => {
    const original = createFolder({id: 'f1', title: 'old', version: '1'});
    const renamed = renameFolder(original, 'new');
    const iconed = setFolderIcon(renamed, 'chaos');

    expect(iconed).toMatchObject({title: 'new', icon: 'chaos'});
    expect(original.title).toBe('old');
    expect(original.icon).toBeNull();
  });

  it('clears the icon when set to null', () => {
    const folder = createFolder({
      id: 'f1',
      title: 't',
      version: '1',
      icon: 'chaos',
    });
    expect(setFolderIcon(folder, null).icon).toBeNull();
  });

  it('toggles archive state with the clock timestamp', () => {
    const folder = createFolder({id: 'f1', title: 't', version: '1'});
    const archived = toggleArchive(folder, clock);

    expect(archived.archivedAt).toBe(FIXED_TIME);
    expect(isArchived(archived)).toBe(true);

    const unarchived = toggleArchive(archived, clock);
    expect(unarchived.archivedAt).toBeNull();
  });
});
