// Item-result enhancer catalogue + the toggle model. Pure: the settings are a
// list of DISABLED enhancer slugs (matching the legacy `disabled-enhancers`
// value), so an absent/empty list means everything is on. `pinnable` has no
// slug in the legacy app and is always active, so it is intentionally not here.

export const ENHANCER_SLUGS = [
  'equivalent-pricings',
  'maximum-sockets',
  'highlight-stat-filters',
  'regroup-similars',
] as const;

export type EnhancerSlug = (typeof ENHANCER_SLUGS)[number];

export function isEnhancerSlug(value: string): value is EnhancerSlug {
  return (ENHANCER_SLUGS as readonly string[]).includes(value);
}

export function isEnhancerEnabled(
  disabled: readonly EnhancerSlug[],
  slug: EnhancerSlug,
): boolean {
  return !disabled.includes(slug);
}

// Returns a new disabled list with `slug` enabled (removed) or disabled (added
// once). Immutable — never mutates the input.
export function withEnhancerEnabled(
  disabled: readonly EnhancerSlug[],
  slug: EnhancerSlug,
  enabled: boolean,
): EnhancerSlug[] {
  const next = disabled.filter((current) => current !== slug);
  if (!enabled) next.push(slug);
  return next;
}

// Port: persists the set of disabled enhancer slugs.
export interface EnhancerSettingsRepository {
  read(): Promise<readonly EnhancerSlug[]>;
  write(disabled: readonly EnhancerSlug[]): Promise<void>;
}
