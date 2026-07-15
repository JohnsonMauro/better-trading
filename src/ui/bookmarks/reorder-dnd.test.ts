import {describe, expect, it} from 'vitest';
import {moveBefore} from './reorder-dnd';

describe('moveBefore', () => {
  it('moves an id forward to before the target', () => {
    expect(moveBefore(['a', 'b', 'c', 'd'], 'd', 'b')).toEqual([
      'a',
      'd',
      'b',
      'c',
    ]);
  });

  it('moves an id backward to before the target', () => {
    expect(moveBefore(['a', 'b', 'c', 'd'], 'a', 'c')).toEqual([
      'b',
      'a',
      'c',
      'd',
    ]);
  });

  it('is a no-op when dragged equals target', () => {
    expect(moveBefore(['a', 'b', 'c'], 'b', 'b')).toEqual(['a', 'b', 'c']);
  });

  it('is a no-op for unknown ids', () => {
    expect(moveBefore(['a', 'b'], 'x', 'a')).toEqual(['a', 'b']);
    expect(moveBefore(['a', 'b'], 'a', 'x')).toEqual(['a', 'b']);
  });
});
