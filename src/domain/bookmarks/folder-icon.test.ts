import {describe, expect, it} from 'vitest';
import {FOLDER_ICONS, folderIconsForVersion, isFolderIcon} from './folder-icon';

describe('folder-icon', () => {
  it('recognises known icon ids', () => {
    expect(isFolderIcon('slayer')).toBe(true);
    expect(isFolderIcon('poe2-titan')).toBe(true);
  });

  it('rejects unknown icon ids', () => {
    expect(isFolderIcon('not-an-icon')).toBe(false);
    expect(isFolderIcon('')).toBe(false);
  });

  it('preserves the historical id oddballs verbatim (migration + image filenames)', () => {
    expect(isFolderIcon('poe2-disciple-of-Varashta')).toBe(true);
    expect(isFolderIcon('poe-2-martial-artist')).toBe(true);
    // the "normalised" spellings must NOT exist
    expect(isFolderIcon('poe2-disciple-of-varashta')).toBe(false);
    expect(isFolderIcon('poe2-martial-artist')).toBe(false);
  });

  it('has no duplicate ids', () => {
    const ids = FOLDER_ICONS.map((icon) => icon.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('partitions icons by trade site version', () => {
    const v1 = folderIconsForVersion('1');
    const v2 = folderIconsForVersion('2');

    expect(v1.every((icon) => icon.version === '1')).toBe(true);
    expect(v2.every((icon) => icon.version === '2')).toBe(true);
    expect(v1.length + v2.length).toBe(FOLDER_ICONS.length);
  });

  it('tags ascendancies with a class and currency with null', () => {
    const slayer = FOLDER_ICONS.find((icon) => icon.id === 'slayer');
    const chaos = FOLDER_ICONS.find((icon) => icon.id === 'chaos');

    expect(slayer).toMatchObject({kind: 'ascendancy', class: 'duelist'});
    expect(chaos).toMatchObject({kind: 'currency', class: null});
  });
});
