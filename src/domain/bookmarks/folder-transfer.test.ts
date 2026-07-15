import {describe, expect, it} from 'vitest';
import {
  deserializeFolder,
  serializeFolder,
  type BookmarkExport,
  type FolderExport,
} from './folder-transfer';

const FOLDER: FolderExport = {
  title: 'Currency',
  version: '2',
  icon: 'poe2-divine',
};
const BOOKMARKS: BookmarkExport[] = [
  {title: 'Divines', location: {version: '2', type: 'search', slug: 'aaa'}},
  {title: 'Exalts 🔥', location: {version: '2', type: 'exchange', slug: 'bbb'}},
];

describe('folder-transfer', () => {
  it('serializes with the v3 prefix', () => {
    expect(serializeFolder(FOLDER, BOOKMARKS).startsWith('3:')).toBe(true);
  });

  it('round-trips folder + bookmarks (including unicode titles)', () => {
    const result = deserializeFolder(serializeFolder(FOLDER, BOOKMARKS));
    expect(result).not.toBeNull();
    expect(result?.folder).toEqual(FOLDER);
    expect(result?.bookmarks).toEqual(BOOKMARKS);
  });

  it('reads a legacy v1 string (no prefix, no version, "type:slug")', () => {
    const legacy = btoa(
      JSON.stringify({
        icn: 'chaos',
        tit: 'Old',
        trs: [{tit: 'T', loc: 'search:xyz'}],
      }),
    );
    const result = deserializeFolder(legacy);

    expect(result?.folder).toEqual({title: 'Old', version: '1', icon: 'chaos'});
    expect(result?.bookmarks).toEqual([
      {title: 'T', location: {version: '1', type: 'search', slug: 'xyz'}},
    ]);
  });

  it('nulls out an unknown icon rather than trusting it', () => {
    const result = deserializeFolder(
      serializeFolder({...FOLDER, icon: null}, []),
    );
    expect(result?.folder.icon).toBeNull();
  });

  it('returns null on malformed input', () => {
    expect(deserializeFolder('3:not-valid-base64!!')).toBeNull();
    expect(deserializeFolder('total garbage')).toBeNull();
  });
});
