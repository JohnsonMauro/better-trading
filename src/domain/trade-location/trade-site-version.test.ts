import {describe, expect, it} from 'vitest';
import {gameToVersion, versionToGame} from './trade-site-version';

describe('trade-site-version', () => {
  it('maps game to persisted version', () => {
    expect(gameToVersion('poe1')).toBe('1');
    expect(gameToVersion('poe2')).toBe('2');
  });

  it('maps persisted version to game', () => {
    expect(versionToGame('1')).toBe('poe1');
    expect(versionToGame('2')).toBe('poe2');
  });

  it('round-trips', () => {
    expect(versionToGame(gameToVersion('poe1'))).toBe('poe1');
    expect(versionToGame(gameToVersion('poe2'))).toBe('poe2');
  });
});
