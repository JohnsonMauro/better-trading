import {describe, expect, it} from 'vitest';
import {buildStatNeedles, matchesAnyNeedle} from './stat-filters';

describe('buildStatNeedles / matchesAnyNeedle', () => {
  it('matches a numeric roll where the label has a #', () => {
    const needles = buildStatNeedles(['# to maximum Life']);
    expect(matchesAnyNeedle('+80 to maximum Life', needles)).toBe(true);
    expect(matchesAnyNeedle('-5 to maximum Life', needles)).toBe(true);
  });

  it('is case-insensitive', () => {
    const needles = buildStatNeedles(['increased attack speed']);
    expect(matchesAnyNeedle('12% INCREASED ATTACK SPEED', needles)).toBe(true);
  });

  it('escapes regex metacharacters in the label', () => {
    const needles = buildStatNeedles(['+#% to Fire Resistance (Cold)']);
    expect(matchesAnyNeedle('+30% to Fire Resistance (Cold)', needles)).toBe(
      true,
    );
  });

  it('does not match unrelated mods', () => {
    const needles = buildStatNeedles(['# to maximum Life']);
    expect(matchesAnyNeedle('+20% to Cold Resistance', needles)).toBe(false);
  });
});
