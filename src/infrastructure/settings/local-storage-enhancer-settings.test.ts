import {beforeEach, describe, expect, it} from 'vitest';
import {
  LocalStorageEnhancerSettings,
  type LocalStorageLike,
} from './local-storage-enhancer-settings';

class FakeLocalStorage implements LocalStorageLike {
  private store = new Map<string, string>();

  constructor(seed?: Record<string, string>) {
    for (const [key, value] of Object.entries(seed ?? {}))
      this.store.set(key, value);
  }

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  raw(key: string): string | null {
    return this.getItem(key);
  }
}

describe('LocalStorageEnhancerSettings', () => {
  let fake: FakeLocalStorage;

  beforeEach(() => {
    fake = new FakeLocalStorage();
  });

  it('reads an empty list when nothing is stored', async () => {
    const settings = new LocalStorageEnhancerSettings(fake);
    expect(await settings.read()).toEqual([]);
  });

  it('parses the legacy comma-joined value, dropping unknown/empty tokens', async () => {
    fake = new FakeLocalStorage({
      'bt-disabled-enhancers': 'maximum-sockets,,bogus,regroup-similars',
    });
    const settings = new LocalStorageEnhancerSettings(fake);

    expect(await settings.read()).toEqual([
      'maximum-sockets',
      'regroup-similars',
    ]);
  });

  it('writes back the legacy comma-joined format under the legacy key', async () => {
    const settings = new LocalStorageEnhancerSettings(fake);

    await settings.write(['equivalent-pricings', 'maximum-sockets']);

    expect(fake.raw('bt-disabled-enhancers')).toBe(
      'equivalent-pricings,maximum-sockets',
    );
  });

  it('round-trips through read after write', async () => {
    const settings = new LocalStorageEnhancerSettings(fake);
    await settings.write(['highlight-stat-filters']);
    expect(await settings.read()).toEqual(['highlight-stat-filters']);
  });
});
