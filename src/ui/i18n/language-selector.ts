// `<bt-language-selector>` — a menu button for switching UI language. Follows
// the WAI-ARIA menu-button pattern: the trigger has `aria-haspopup`/`aria-expanded`,
// the popup is `role="menu"` with `role="menuitemradio"` + `aria-checked` items
// (a value choice, not commands). Each option's meaning is its language name in
// its own language, tagged with `lang`; the flag is decorative (`aria-hidden`)
// because a flag denotes a country, not a language (WCAG 1.1.1/4.1.2). Keyboard:
// Enter/Space/Down open, arrows + Home/End move, Enter/Space pick, Esc closes
// and restores focus.

import {BtElement} from '../components/bt-element';
import {t} from './t';
import {getCurrentLocale} from './locale-controller';
import {LOCALES, type LocaleCode, type LocaleInfo} from './locales';

export interface LanguageSelectorDeps {
  onSelect(code: LocaleCode): void;
}

export class BtLanguageSelector extends BtElement {
  static override styles = `
    :host { display: inline-block; position: relative; }
    .bt-lang-trigger {
      display: inline-flex; align-items: center; gap: 4px;
      font: inherit; color: var(--bt-beige); background: var(--bt-gray);
      border: 1px solid var(--bt-gray-alt); border-radius: var(--bt-radius);
      padding: 3px 6px; cursor: pointer; min-height: 24px;
    }
    .bt-lang-trigger:hover { color: var(--bt-white); }
    .bt-lang-caret { font-size: 10px; }
    .bt-lang-menu {
      position: absolute; right: 0; z-index: 1; min-width: 180px; margin-top: 2px;
      padding: 3px; list-style: none;
      background: var(--bt-black); border: 1px solid var(--bt-gray-alt);
      border-radius: var(--bt-radius); box-shadow: 0 4px 12px rgba(0,0,0,.5);
    }
    .bt-lang-option {
      display: flex; align-items: center; gap: 8px; width: 100%;
      font: inherit; color: var(--bt-beige); background: none; border: none;
      border-radius: var(--bt-radius); padding: 5px 8px; cursor: pointer; text-align: left;
    }
    .bt-lang-option:hover, .bt-lang-option:focus-visible { background: var(--bt-gray); color: var(--bt-white); outline: none; }
    .bt-lang-option[aria-checked='true'] { color: var(--bt-white); }
    .bt-lang-check { width: 12px; }
    .bt-lang-flag { font-size: 14px; }
  `;

  private deps: LanguageSelectorDeps | null = null;
  private open = false;
  private readonly onDocumentPointer = (event: Event): void => {
    if (this.open && !event.composedPath().includes(this)) this.close();
  };

  configure(deps: LanguageSelectorDeps): void {
    this.deps = deps;
    if (this.isConnected) this.rerender();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    document.removeEventListener('pointerdown', this.onDocumentPointer, true);
  }

  protected render(): void {
    const current = getCurrentLocale();
    const info =
      LOCALES.find((locale) => locale.code === current) ?? LOCALES[0]!;

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'bt-lang-trigger';
    trigger.setAttribute('aria-haspopup', 'true');
    trigger.setAttribute('aria-expanded', String(this.open));
    trigger.setAttribute('aria-label', t('panel.language'));
    trigger.append(
      flagSpan(info),
      textSpan('bt-lang-current', info.nativeName, info.lang),
      caret(),
    );
    trigger.addEventListener('click', () => this.toggle());
    trigger.addEventListener('keydown', (event) => this.onTriggerKey(event));

    this.root.append(trigger);
    if (this.open) this.root.append(this.renderMenu(current));
  }

  private renderMenu(current: LocaleCode): HTMLElement {
    const menu = document.createElement('div');
    menu.className = 'bt-lang-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', t('panel.language'));

    for (const locale of LOCALES) {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'bt-lang-option';
      option.setAttribute('role', 'menuitemradio');
      option.setAttribute('aria-checked', String(locale.code === current));
      option.tabIndex = -1;
      option.dataset.code = locale.code;
      option.lang = locale.lang;

      option.append(
        check(locale.code === current),
        flagSpan(locale),
        textSpan('bt-lang-name', locale.nativeName, locale.lang),
      );
      option.addEventListener('click', () => this.select(locale.code));
      option.addEventListener('keydown', (event) => this.onOptionKey(event));
      menu.append(option);
    }
    return menu;
  }

  private toggle(): void {
    if (this.open) this.close(true);
    else this.openMenu();
  }

  private openMenu(): void {
    this.open = true;
    document.addEventListener('pointerdown', this.onDocumentPointer, true);
    this.rerender();
    queueMicrotask(() => this.focusOption(this.checkedIndex()));
  }

  private close(restoreFocus = false): void {
    if (!this.open) return;
    this.open = false;
    document.removeEventListener('pointerdown', this.onDocumentPointer, true);
    this.rerender();
    if (restoreFocus) queueMicrotask(() => this.trigger()?.focus());
  }

  private select(code: LocaleCode): void {
    this.close(true);
    this.deps?.onSelect(code);
  }

  private onTriggerKey(event: KeyboardEvent): void {
    if (['ArrowDown', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      this.openMenu();
    }
  }

  private onOptionKey(event: KeyboardEvent): void {
    const options = this.options();
    const index = options.indexOf(event.target as HTMLButtonElement);
    if (index === -1) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusOption((index + 1) % options.length);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusOption((index - 1 + options.length) % options.length);
        break;
      case 'Home':
        event.preventDefault();
        this.focusOption(0);
        break;
      case 'End':
        event.preventDefault();
        this.focusOption(options.length - 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        options[index]?.click();
        break;
      case 'Escape':
      case 'Tab':
        event.preventDefault();
        this.close(true);
        break;
    }
  }

  private options(): HTMLButtonElement[] {
    return [
      ...this.root.querySelectorAll<HTMLButtonElement>('.bt-lang-option'),
    ];
  }

  private checkedIndex(): number {
    const index = this.options().findIndex(
      (option) => option.getAttribute('aria-checked') === 'true',
    );
    return index === -1 ? 0 : index;
  }

  private focusOption(index: number): void {
    this.options()[index]?.focus();
  }

  private trigger(): HTMLButtonElement | null {
    return this.root.querySelector('.bt-lang-trigger');
  }
}

function flagSpan(info: LocaleInfo): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = 'bt-lang-flag';
  span.setAttribute('aria-hidden', 'true');
  span.textContent = info.flag;
  return span;
}

function textSpan(
  className: string,
  text: string,
  lang: string,
): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = className;
  span.lang = lang;
  span.textContent = text;
  return span;
}

function caret(): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = 'bt-lang-caret';
  span.setAttribute('aria-hidden', 'true');
  span.textContent = '▾';
  return span;
}

function check(checked: boolean): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = 'bt-lang-check';
  span.setAttribute('aria-hidden', 'true');
  span.textContent = checked ? '✓' : '';
  return span;
}

export const BT_LANGUAGE_SELECTOR_TAG = 'bt-language-selector';

export function defineLanguageSelector(): void {
  if (!customElements.get(BT_LANGUAGE_SELECTOR_TAG))
    customElements.define(BT_LANGUAGE_SELECTOR_TAG, BtLanguageSelector);
}
