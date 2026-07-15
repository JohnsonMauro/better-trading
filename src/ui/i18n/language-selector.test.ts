import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {
  type BtLanguageSelector,
  BT_LANGUAGE_SELECTOR_TAG,
  defineLanguageSelector,
} from './language-selector';
import {applyLocale} from './locale-controller';

function mount(onSelect = vi.fn()): BtLanguageSelector {
  const el = document.createElement(
    BT_LANGUAGE_SELECTOR_TAG,
  ) as BtLanguageSelector;
  el.configure({onSelect});
  document.body.append(el);
  return el;
}

const trigger = (el: BtLanguageSelector): HTMLButtonElement =>
  el.shadowRoot!.querySelector('.bt-lang-trigger')!;
const options = (el: BtLanguageSelector): HTMLButtonElement[] => [
  ...el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.bt-lang-option'),
];

beforeEach(() => {
  defineLanguageSelector();
  applyLocale('en');
});

afterEach(() => {
  document.body.innerHTML = '';
  applyLocale('en');
});

describe('BtLanguageSelector', () => {
  it('shows the current language on the trigger and is closed by default', () => {
    const el = mount();
    expect(trigger(el).textContent).toContain('English');
    expect(trigger(el).getAttribute('aria-expanded')).toBe('false');
    expect(el.shadowRoot!.querySelector('[role="menu"]')).toBeNull();
  });

  it('opens a menu of menuitemradio options with the current one checked', () => {
    const el = mount();
    trigger(el).click();

    expect(trigger(el).getAttribute('aria-expanded')).toBe('true');
    const opts = options(el);
    expect(opts.length).toBe(7);
    expect(opts.every((o) => o.getAttribute('role') === 'menuitemradio')).toBe(
      true,
    );
    const checked = opts.find((o) => o.getAttribute('aria-checked') === 'true');
    expect(checked?.dataset.code).toBe('en');
  });

  it('tags each option with its language and native name, flag decorative', () => {
    const el = mount();
    trigger(el).click();
    const pt = options(el).find((o) => o.dataset.code === 'pt-BR')!;

    expect(pt.querySelector('.bt-lang-name')?.getAttribute('lang')).toBe(
      'pt-BR',
    );
    expect(pt.querySelector('.bt-lang-name')?.textContent).toBe(
      'Português (Brasil)',
    );
    expect(pt.querySelector('.bt-lang-flag')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
  });

  it('selecting an option reports the code and closes the menu', () => {
    const onSelect = vi.fn();
    const el = mount(onSelect);
    trigger(el).click();

    options(el)
      .find((o) => o.dataset.code === 'ja')!
      .click();

    expect(onSelect).toHaveBeenCalledWith('ja');
    expect(el.shadowRoot!.querySelector('[role="menu"]')).toBeNull();
    expect(trigger(el).getAttribute('aria-expanded')).toBe('false');
  });

  it('Escape closes the menu', () => {
    const el = mount();
    trigger(el).click();
    options(el)[0]!.dispatchEvent(
      new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}),
    );
    expect(el.shadowRoot!.querySelector('[role="menu"]')).toBeNull();
  });

  it('reflects an externally applied locale on the trigger', async () => {
    const el = mount();
    applyLocale('de');
    // BtElement re-renders on the locale-change event via a microtask.
    await Promise.resolve();
    expect(trigger(el).textContent).toContain('Deutsch');
  });
});
