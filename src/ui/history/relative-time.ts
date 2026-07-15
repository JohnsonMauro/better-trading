// Formats an ISO/UTC timestamp as a relative phrase ("3 hours ago") using the
// native Intl.RelativeTimeFormat — no date-fns. `nowMs` is injected so the
// result is deterministic and testable. Returns '' for unparseable input.

const UNITS: ReadonlyArray<readonly [Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
  ['second', 1],
];

export function relativeTime(timestamp: string, nowMs: number): string {
  const then = new Date(timestamp).getTime();
  if (Number.isNaN(then)) return '';

  const diffSeconds = Math.round((then - nowMs) / 1000);
  const formatter = new Intl.RelativeTimeFormat(undefined, {numeric: 'auto'});

  for (const [unit, secondsPerUnit] of UNITS) {
    if (Math.abs(diffSeconds) >= secondsPerUnit || unit === 'second') {
      return formatter.format(Math.round(diffSeconds / secondsPerUnit), unit);
    }
  }

  return '';
}
