import {beforeEach, describe, expect, it} from 'vitest';
import {getDisabledEnhancers, setEnhancerEnabled} from './enhancer-settings';
import type {
  EnhancerSettingsRepository,
  EnhancerSlug,
} from '../../domain/settings/enhancer';

class InMemoryEnhancerSettings implements EnhancerSettingsRepository {
  private disabled: readonly EnhancerSlug[] = [];

  constructor(initial: readonly EnhancerSlug[] = []) {
    this.disabled = initial;
  }

  read(): Promise<readonly EnhancerSlug[]> {
    return Promise.resolve(this.disabled);
  }

  write(disabled: readonly EnhancerSlug[]): Promise<void> {
    this.disabled = disabled;
    return Promise.resolve();
  }
}

describe('enhancer settings use cases', () => {
  let deps: {repository: InMemoryEnhancerSettings};

  beforeEach(() => {
    deps = {repository: new InMemoryEnhancerSettings(['maximum-sockets'])};
  });

  it('reads the persisted disabled list', async () => {
    expect(await getDisabledEnhancers(deps)).toEqual(['maximum-sockets']);
  });

  it('disabling an enhancer persists it and returns the new list', async () => {
    const next = await setEnhancerEnabled(deps, 'regroup-similars', false);

    expect(next).toEqual(['maximum-sockets', 'regroup-similars']);
    expect(await getDisabledEnhancers(deps)).toEqual([
      'maximum-sockets',
      'regroup-similars',
    ]);
  });

  it('enabling an enhancer removes it from the disabled list', async () => {
    const next = await setEnhancerEnabled(deps, 'maximum-sockets', true);

    expect(next).toEqual([]);
    expect(await getDisabledEnhancers(deps)).toEqual([]);
  });
});
