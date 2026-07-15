// UI: highlights the mod lines on a result row that match the active search's
// stat filters. Ports the legacy `highlight-stat-filters` enhancer — the needle
// matching is pure (domain), this only touches the DOM.

import {matchesAnyNeedle} from '../../domain/item-results/stat-filters';

const MODS_SELECTOR = '.explicitMod, .pseudoMod, .implicitMod';
const HIGHLIGHT_CLASS = 'bt-highlight-stat-filters';

export function highlightStatFilters(
  row: HTMLElement,
  needles: readonly RegExp[],
): void {
  if (needles.length === 0) return;

  row.querySelectorAll<HTMLElement>(MODS_SELECTOR).forEach((mod) => {
    if (matchesAnyNeedle(mod.textContent ?? '', needles))
      mod.classList.add(HIGHLIGHT_CLASS);
  });
}
