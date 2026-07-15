import {describe, expect, it} from 'vitest';
import {decodeBase64, encodeBase64} from './base64';

describe('base64', () => {
  it('round-trips ascii', () => {
    expect(decodeBase64(encodeBase64('hello world'))).toBe('hello world');
  });

  it('round-trips unicode (emoji, accents)', () => {
    const text = 'Settlers 🔥 café — ✨';
    expect(decodeBase64(encodeBase64(text))).toBe(text);
  });

  it('matches btoa for plain ascii (legacy compatibility)', () => {
    expect(encodeBase64('{"a":1}')).toBe(btoa('{"a":1}'));
  });
});
