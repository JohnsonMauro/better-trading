// Typed wrapper over a WebExtension storage area, preserving the legacy on-disk
// format so existing user data migrates with zero loss:
//   - stored as `{value, expiresAt}` (TTL support)
//   - keys lowercased, optional `--<league>` suffix
// The area is injected so this stays unit-testable without a real `chrome`.

export interface StorageArea {
  get(keys: string[] | null): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string | string[]): Promise<void>;
}

interface StoragePayload {
  value: unknown;
  expiresAt: string | null;
}

export class ExtensionStorage {
  constructor(private readonly area: StorageArea) {}

  async getValue<T>(
    key: string,
    league: string | null = null,
  ): Promise<T | null> {
    const formatted = this.formatKey(key, league);
    const result = await this.area.get([formatted]);
    const payload = result[formatted] as StoragePayload | undefined;
    if (!payload) return null;

    if (payload.expiresAt && Date.now() > new Date(payload.expiresAt).getTime())
      return null;
    return payload.value as T;
  }

  async setValue(
    key: string,
    value: unknown,
    league: string | null = null,
  ): Promise<void> {
    await this.write(key, league, {value, expiresAt: null});
  }

  async setEphemeralValue(
    key: string,
    value: unknown,
    ttlMs: number,
    league: string | null = null,
  ): Promise<void> {
    const expiresAt = new Date(Date.now() + ttlMs).toUTCString();
    await this.write(key, league, {value, expiresAt});
  }

  async deleteValue(key: string, league: string | null = null): Promise<void> {
    await this.area.remove(this.formatKey(key, league));
  }

  private async write(
    key: string,
    league: string | null,
    payload: StoragePayload,
  ): Promise<void> {
    await this.area.set({[this.formatKey(key, league)]: payload});
  }

  private formatKey(key: string, league: string | null): string {
    const formatted = league ? `${key}--${league}` : key;
    return formatted.toLowerCase();
  }
}
