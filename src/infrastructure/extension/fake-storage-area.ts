// Test double for StorageArea — an in-memory map mimicking chrome.storage.local.

import type {StorageArea} from './storage';

export class FakeStorageArea implements StorageArea {
  readonly data = new Map<string, unknown>();

  get(keys: string[] | null): Promise<Record<string, unknown>> {
    const requested = keys ?? [...this.data.keys()];
    const result: Record<string, unknown> = {};
    for (const key of requested) {
      if (this.data.has(key)) result[key] = this.data.get(key);
    }
    return Promise.resolve(result);
  }

  set(items: Record<string, unknown>): Promise<void> {
    for (const [key, value] of Object.entries(items)) this.data.set(key, value);
    return Promise.resolve();
  }

  remove(keys: string | string[]): Promise<void> {
    for (const key of Array.isArray(keys) ? keys : [keys])
      this.data.delete(key);
    return Promise.resolve();
  }
}
