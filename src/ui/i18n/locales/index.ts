// Locale registry: the supported locales (with the metadata the language
// selector needs) and their catalogues, plus a pure resolver that picks the
// active locale from a saved override or the browser's languages.

import {en, type MessageKey} from './en';
import {ptBR} from './pt-BR';
import {es} from './es';
import {zh} from './zh';
import {ja} from './ja';
import {ru} from './ru';
import {de} from './de';

export type LocaleCode = 'en' | 'pt-BR' | 'es' | 'zh' | 'ja' | 'ru' | 'de';

export interface LocaleInfo {
  readonly code: LocaleCode;
  // Language name in its own language — carries the meaning (flags are decorative
  // per a11y: a flag is a country, not a language).
  readonly nativeName: string;
  // Decorative flag emoji; English uses a globe (no country owns "English").
  readonly flag: string;
  // BCP-47 tag for the `lang` attribute on the injected UI root.
  readonly lang: string;
}

export const LOCALES: readonly LocaleInfo[] = [
  {code: 'en', nativeName: 'English', flag: '🌐', lang: 'en'},
  {code: 'pt-BR', nativeName: 'Português (Brasil)', flag: '🇧🇷', lang: 'pt-BR'},
  {code: 'es', nativeName: 'Español', flag: '🇪🇸', lang: 'es'},
  {code: 'zh', nativeName: '简体中文', flag: '🇨🇳', lang: 'zh-Hans'},
  {code: 'ja', nativeName: '日本語', flag: '🇯🇵', lang: 'ja'},
  {code: 'ru', nativeName: 'Русский', flag: '🇷🇺', lang: 'ru'},
  {code: 'de', nativeName: 'Deutsch', flag: '🇩🇪', lang: 'de'},
];

export const CATALOGUES: Record<LocaleCode, Record<MessageKey, string>> = {
  en,
  'pt-BR': ptBR,
  es,
  zh,
  ja,
  ru,
  de,
};

export const DEFAULT_LOCALE: LocaleCode = 'en';

export function isLocaleCode(value: string): value is LocaleCode {
  return LOCALES.some((locale) => locale.code === value);
}

export function localeInfo(code: LocaleCode): LocaleInfo {
  // Non-null: `code` is a LocaleCode, so it is always in LOCALES.
  return LOCALES.find((locale) => locale.code === code)!;
}

// A saved override wins; otherwise the first browser language that matches a
// supported locale (exact code, then base language) is used; else English.
export function resolveLocale(
  saved: string | null,
  navigatorLanguages: readonly string[],
): LocaleCode {
  if (saved && isLocaleCode(saved)) return saved;

  for (const language of navigatorLanguages) {
    const match = matchNavigatorLanguage(language);
    if (match) return match;
  }

  return DEFAULT_LOCALE;
}

function matchNavigatorLanguage(language: string): LocaleCode | null {
  const lower = language.toLowerCase();

  const exact = LOCALES.find((locale) => locale.code.toLowerCase() === lower);
  if (exact) return exact.code;

  const base = lower.split('-')[0];
  const byBase = LOCALES.find(
    (locale) => locale.code.toLowerCase().split('-')[0] === base,
  );
  return byBase?.code ?? null;
}
