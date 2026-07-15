// Lowercase, spaces→hyphens, drop non-word chars. Ported verbatim from the
// legacy util so currency slugs match poe.ninja lookups exactly.

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/ /g, '-')
    .replace(/[^-\w]/g, '');
}
