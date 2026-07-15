import {describe, expect, it} from 'vitest';
import {slugify} from './slugify';

describe('slugify', () => {
  it('lowercases and hyphenates spaces', () => {
    expect(slugify('Divine Orb')).toBe('divine-orb');
    expect(slugify('Orb of Alchemy')).toBe('orb-of-alchemy');
  });

  it('drops non-word characters', () => {
    expect(slugify("Rogue's Marker")).toBe('rogues-marker');
    expect(slugify('Maven’s Invitation!')).toBe('mavens-invitation');
  });
});
