// Tiny i18n facade: `t(key, params?)` looks the key up in the active catalogue
// and formats it. English is the only bundled locale today; `setLocale` exists
// so more can be registered without touching call sites.

import type {MessageParams} from './format-message';
import {formatMessage} from './format-message';
import {en, type MessageKey} from './locales/en';

type Catalogue = Record<string, string>;

let catalogue: Catalogue = en;

export function setLocale(messages: Catalogue): void {
  catalogue = messages;
}

export function t(key: MessageKey, params?: MessageParams): string {
  const template = catalogue[key];
  if (template === undefined) return key; // surface missing keys instead of blank

  return formatMessage(template, params);
}
