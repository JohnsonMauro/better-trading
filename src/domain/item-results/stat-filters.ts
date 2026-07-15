// Pure logic for the `highlight-stat-filters` enhancer: turn the search's stat
// filter labels into matchers, and test a mod line against them. The `#`
// placeholder in a stat label stands for a numeric roll, so it becomes a
// signed-integer pattern (matching the legacy behaviour).

import {escapeRegex} from '../shared/escape-regex';

export function buildStatNeedles(stats: readonly string[]): RegExp[] {
  return stats.map(
    (stat) => new RegExp(escapeRegex(stat).replace(/#/g, '[+-]?\\d+'), 'i'),
  );
}

export function matchesAnyNeedle(
  text: string,
  needles: readonly RegExp[],
): boolean {
  return needles.some((needle) => needle.test(text));
}
