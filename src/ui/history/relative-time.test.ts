import {describe, expect, it} from 'vitest';
import {relativeTime} from './relative-time';

const NOW = Date.parse('2026-07-15T12:00:00Z');

describe('relativeTime', () => {
  it('formats seconds/minutes/hours/days in the past', () => {
    expect(relativeTime('2026-07-15T11:59:30Z', NOW)).toContain('30');
    expect(relativeTime('2026-07-15T11:30:00Z', NOW)).toContain('30');
    expect(relativeTime('2026-07-15T09:00:00Z', NOW)).toContain('3');
    expect(relativeTime('2026-07-13T12:00:00Z', NOW)).toContain('2');
  });

  it('returns empty for unparseable input', () => {
    expect(relativeTime('', NOW)).toBe('');
    expect(relativeTime('not-a-date', NOW)).toBe('');
  });
});
