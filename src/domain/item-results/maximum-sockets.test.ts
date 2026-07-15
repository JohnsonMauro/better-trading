import {describe, expect, it} from 'vitest';
import {
  maximumSocketsWarning,
  type MaximumSocketsInput,
} from './maximum-sockets';

const armor = (
  ilvl: number | null,
  socketsCount: number,
): MaximumSocketsInput => ({type: 'armor', ilvl, socketsCount});

describe('maximumSocketsWarning', () => {
  it('only applies to PoE1 (version 1)', () => {
    expect(maximumSocketsWarning(armor(10, 1), '2')).toBeNull();
    expect(maximumSocketsWarning(armor(10, 1), '1')).toBe(3);
  });

  it('warns with the socket cap when the item shows fewer sockets than allowed', () => {
    expect(maximumSocketsWarning(armor(1, 1), '1')).toBe(2); // ilvl<=1 → cap 2
    expect(maximumSocketsWarning(armor(10, 1), '1')).toBe(3); // ilvl<=24 → cap 3
    expect(maximumSocketsWarning(armor(30, 2), '1')).toBe(4); // ilvl<=34 → cap 4
  });

  it('stays silent when the item already meets or exceeds the cap', () => {
    expect(maximumSocketsWarning(armor(10, 3), '1')).toBeNull(); // cap 3, shows 3
    expect(maximumSocketsWarning(armor(10, 4), '1')).toBeNull();
  });

  it('stays silent for high item levels with no cap', () => {
    expect(maximumSocketsWarning(armor(60, 4), '1')).toBeNull();
  });

  it('ignores non-armor, missing ilvl, and zero sockets', () => {
    expect(
      maximumSocketsWarning({type: 'ring', ilvl: 10, socketsCount: 1}, '1'),
    ).toBeNull();
    expect(maximumSocketsWarning(armor(null, 1), '1')).toBeNull();
    expect(maximumSocketsWarning(armor(10, 0), '1')).toBeNull();
  });
});
