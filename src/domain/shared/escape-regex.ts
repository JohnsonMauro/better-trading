// Escapes regex metacharacters in a literal string. Ported verbatim from the
// legacy utility so stat-filter matching behaves identically.

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
