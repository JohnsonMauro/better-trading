// DOM adapter: scrapes a human-friendly title from the trade site's search
// form, used to label history entries (and, later, saved searches). Ported from
// the legacy `search-panel` service — same selectors and "Any" null values.
// Encapsulates these brittle selectors so nothing else depends on the form DOM.

const NULL_RARITY = 'Any';
const NULL_CATEGORY = 'Any';

const SEARCH_INPUT_SELECTOR = '.search-panel .search-bar .search-left input';
const CATEGORY_INPUT_SELECTOR =
  '.search-advanced-items .filter-group:nth-of-type(1) .filter-property:nth-of-type(1) input';
const RARITY_INPUT_SELECTOR =
  '.search-advanced-items .filter-group:nth-of-type(1) .filter-property:nth-of-type(2) input';
const STATS_SELECTOR =
  '.search-advanced-pane:last-child .filter-group-body .filter:not(.disabled) .filter-title';

// Recommends a title from the current search: the free-text name if present,
// else "Category" or "Category (Rarity)". Empty string when nothing is set.
export function recommendTitle(doc: Document = document): string {
  const name = scrapeInput(doc, SEARCH_INPUT_SELECTOR);
  if (name) return name;

  const category = scrapeInput(doc, CATEGORY_INPUT_SELECTOR, NULL_CATEGORY);
  const rarity = scrapeInput(doc, RARITY_INPUT_SELECTOR, NULL_RARITY);

  if (!category) return '';
  if (!rarity) return category;
  return `${category} (${rarity})`;
}

// Scrapes the active (non-disabled) stat filter labels, normalised the way the
// legacy `getStats` did: trimmed, lowercased, and with a leading "pseudo "
// dropped. Used to highlight matching mods on result rows.
export function scrapeStats(doc: Document = document): string[] {
  const stats: string[] = [];
  doc.querySelectorAll<HTMLElement>(STATS_SELECTOR).forEach((element) => {
    const stat = (element.textContent ?? '')
      .trim()
      .toLowerCase()
      .replace(/^pseudo /, '');
    if (stat) stats.push(stat);
  });
  return stats;
}

function scrapeInput(
  doc: Document,
  selector: string,
  nullValue?: string,
): string | null {
  const input = doc.querySelector<HTMLInputElement>(selector);
  const value = input?.value;
  if (!value) return null;
  if (nullValue && value === nullValue) return null;

  return value;
}
