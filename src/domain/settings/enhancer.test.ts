import {describe, expect, it} from 'vitest';
import {
  isEnhancerSlug,
  isEnhancerEnabled,
  withEnhancerEnabled,
  type EnhancerSlug,
} from './enhancer';

describe('enhancer settings model', () => {
  it('recognises known slugs only', () => {
    expect(isEnhancerSlug('equivalent-pricings')).toBe(true);
    expect(isEnhancerSlug('pinnable')).toBe(false);
    expect(isEnhancerSlug('')).toBe(false);
  });

  it('treats a slug as enabled unless it is in the disabled list', () => {
    expect(isEnhancerEnabled([], 'maximum-sockets')).toBe(true);
    expect(isEnhancerEnabled(['maximum-sockets'], 'maximum-sockets')).toBe(
      false,
    );
  });

  it('disables a slug by adding it once, without mutating the input', () => {
    const disabled: readonly EnhancerSlug[] = [];
    const next = withEnhancerEnabled(disabled, 'regroup-similars', false);

    expect(next).toEqual(['regroup-similars']);
    expect(disabled).toEqual([]);
    // Disabling again does not duplicate it.
    expect(withEnhancerEnabled(next, 'regroup-similars', false)).toEqual([
      'regroup-similars',
    ]);
  });

  it('enables a slug by removing it from the disabled list', () => {
    const next = withEnhancerEnabled(
      ['regroup-similars', 'maximum-sockets'],
      'regroup-similars',
      true,
    );
    expect(next).toEqual(['maximum-sockets']);
  });
});
