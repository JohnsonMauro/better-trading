// Runtime locale switching. `applyLocale` swaps the active catalogue and
// broadcasts a `bt:locale-change` event on `document`; every mounted component
// listens and re-renders (see BtElement). Persistence and boot-time resolution
// live in the composition root — this module only owns the in-memory current
// locale and the broadcast.

import {setLocale} from './t';
import {
  CATALOGUES,
  DEFAULT_LOCALE,
  localeInfo,
  type LocaleCode,
} from './locales';

export const LOCALE_CHANGE_EVENT = 'bt:locale-change';

export interface LocaleChangeDetail {
  readonly code: LocaleCode;
  readonly lang: string;
}

let current: LocaleCode = DEFAULT_LOCALE;

export function getCurrentLocale(): LocaleCode {
  return current;
}

export function applyLocale(
  code: LocaleCode,
  target: Document = document,
): void {
  current = code;
  setLocale(CATALOGUES[code]);

  const detail: LocaleChangeDetail = {code, lang: localeInfo(code).lang};
  target.dispatchEvent(new CustomEvent(LOCALE_CHANGE_EVENT, {detail}));
}
