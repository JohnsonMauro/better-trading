import {beforeEach, describe, expect, it} from 'vitest';
import {ExtensionStorage} from './storage';
import {FakeStorageArea} from './fake-storage-area';

describe('ExtensionStorage', () => {
  let area: FakeStorageArea;
  let storage: ExtensionStorage;

  beforeEach(() => {
    area = new FakeStorageArea();
    storage = new ExtensionStorage(area);
  });

  it('round-trips a value', async () => {
    await storage.setValue('bookmark-folders', [{id: 'a'}]);
    expect(await storage.getValue('bookmark-folders')).toEqual([{id: 'a'}]);
  });

  it('lowercases keys and appends the league suffix', async () => {
    await storage.setValue('Ratios', 1, 'Standard');
    expect([...area.data.keys()]).toEqual(['ratios--standard']);
  });

  it('returns null for a missing key', async () => {
    expect(await storage.getValue('nope')).toBeNull();
  });

  it('honours a live TTL and expires stale values', async () => {
    await storage.setEphemeralValue('fresh', 42, 60_000);
    expect(await storage.getValue('fresh')).toBe(42);

    await storage.setEphemeralValue('stale', 42, -60_000); // already expired
    expect(await storage.getValue('stale')).toBeNull();
  });

  it('deletes a value', async () => {
    await storage.setValue('temp', 1);
    await storage.deleteValue('temp');
    expect(await storage.getValue('temp')).toBeNull();
  });
});
