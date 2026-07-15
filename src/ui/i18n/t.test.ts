import {describe, expect, it} from 'vitest';
import {t} from './t';
import {formatMessage} from './format-message';

describe('formatMessage', () => {
  it('interpolates named arguments', () => {
    expect(formatMessage('Max. {maximum} sockets', {maximum: 4})).toBe(
      'Max. 4 sockets',
    );
  });

  it('drops unknown placeholders', () => {
    expect(formatMessage('Hi {missing}!', {})).toBe('Hi !');
  });

  const plural =
    '{count, plural, =0 {} =1 {1 similar result} other {# similar results}}';

  it('selects the exact plural branch', () => {
    expect(formatMessage(plural, {count: 0})).toBe('');
    expect(formatMessage(plural, {count: 1})).toBe('1 similar result');
  });

  it('falls back to other and substitutes #', () => {
    expect(formatMessage(plural, {count: 5})).toBe('5 similar results');
  });
});

describe('t', () => {
  it('resolves catalogue keys with params', () => {
    expect(t('item-results.maximum-sockets.warning', {maximum: 3})).toBe(
      'Max. 3 sockets',
    );
  });

  it('resolves plural catalogue keys', () => {
    expect(t('item-results.regroup-similars.button', {count: 2})).toBe(
      '2 similar results',
    );
  });
});
