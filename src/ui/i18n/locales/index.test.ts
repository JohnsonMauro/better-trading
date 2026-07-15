import {describe, expect, it} from 'vitest';
import {CATALOGUES, LOCALES, isLocaleCode, resolveLocale} from './index';
import {en} from './en';

describe('locale registry', () => {
  it('every locale has a catalogue with the full English key set', () => {
    const englishKeys = Object.keys(en).sort();
    for (const {code} of LOCALES) {
      expect(Object.keys(CATALOGUES[code]).sort()).toEqual(englishKeys);
    }
  });

  it('recognises supported codes only', () => {
    expect(isLocaleCode('pt-BR')).toBe(true);
    expect(isLocaleCode('fr')).toBe(false);
  });
});

describe('resolveLocale', () => {
  it('prefers a valid saved override', () => {
    expect(resolveLocale('ja', ['en-US'])).toBe('ja');
  });

  it('ignores an invalid saved override', () => {
    expect(resolveLocale('klingon', ['de'])).toBe('de');
  });

  it('matches an exact browser locale code', () => {
    expect(resolveLocale(null, ['pt-BR'])).toBe('pt-BR');
  });

  it('falls back to the base language', () => {
    expect(resolveLocale(null, ['pt-PT'])).toBe('pt-BR');
    expect(resolveLocale(null, ['es-419'])).toBe('es');
    expect(resolveLocale(null, ['zh-CN'])).toBe('zh');
  });

  it('walks the language list in order', () => {
    expect(resolveLocale(null, ['fr', 'ko', 'ru'])).toBe('ru');
  });

  it('defaults to English when nothing matches', () => {
    expect(resolveLocale(null, ['fr', 'ko'])).toBe('en');
    expect(resolveLocale(null, [])).toBe('en');
  });
});
