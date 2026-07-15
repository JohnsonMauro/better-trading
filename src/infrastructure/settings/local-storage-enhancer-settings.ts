// EnhancerSettingsRepository backed by the page's localStorage, preserving the
// legacy layout so existing preferences survive: key `bt-disabled-enhancers`,
// value a comma-joined slug string. (Unlike bookmarks/history this one lived in
// localStorage, not chrome.storage — the legacy `getLocalValue`/`setLocalValue`
// wrote `bt-<key>` there. A content script shares the host page's localStorage,
// so the same value is read back.) Unknown/empty tokens are dropped on read.

import type {
  EnhancerSettingsRepository,
  EnhancerSlug,
} from '../../domain/settings/enhancer';
import {isEnhancerSlug} from '../../domain/settings/enhancer';

const STORAGE_KEY = 'bt-disabled-enhancers';

export interface LocalStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export class LocalStorageEnhancerSettings implements EnhancerSettingsRepository {
  constructor(
    private readonly storage: LocalStorageLike = window.localStorage,
  ) {}

  read(): Promise<readonly EnhancerSlug[]> {
    const raw = this.storage.getItem(STORAGE_KEY) ?? '';
    return Promise.resolve(raw.split(',').filter(isEnhancerSlug));
  }

  write(disabled: readonly EnhancerSlug[]): Promise<void> {
    this.storage.setItem(STORAGE_KEY, disabled.join(','));
    return Promise.resolve();
  }
}
