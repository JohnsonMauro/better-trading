// Base class for the extension's shadow-DOM UI views.
//
// Content scripts run in an *isolated world* where `window.customElements` is
// `null` — the custom-element registry lives only in the page's main world. So
// we cannot register (or upgrade) custom elements from here. Instead each view
// OWNS a plain host element with an attached shadow root: identical CSS/DOM
// isolation, no registry required. See `[[isolated-world-customelements]]`.
//
// Subclasses set a static `styles` string and implement `render()`. Lifecycle:
// `new` → optional `configure(...)` → `mount()` renders once and returns the
// host to insert; call `rerender()` after state changes; `destroy()` detaches
// the locale listener when the host is discarded for good.

import {tokensCss} from '../styles/tokens';
import {componentsCss} from '../styles/components';
import {LOCALE_CHANGE_EVENT} from '../i18n/locale-controller';

export abstract class BtElement {
  // The element this view lives in; insert `host` into the DOM (or its shadow).
  readonly host: HTMLElement;
  protected readonly root: ShadowRoot;
  private rendered = false;

  static styles = '';

  // Re-render on locale change, deferred to a microtask so it runs after the
  // synchronous event dispatch — a parent (e.g. the panel) may detach/re-attach
  // this host during its own handler, and deferring keeps our re-render
  // independent of that ordering.
  private readonly onLocaleChange = (): void => {
    queueMicrotask(() => {
      if (this.rendered) this.rerender();
    });
  };

  // `tagName` is a cosmetic host tag (e.g. `bt-panel`) so the injected UI reads
  // clearly in devtools; it carries no behavior (nothing is registered).
  constructor(tagName = 'div') {
    this.host = document.createElement(tagName);
    this.root = this.host.attachShadow({mode: 'open'});
    document.addEventListener(LOCALE_CHANGE_EVENT, this.onLocaleChange);
  }

  // Renders once (idempotent) and returns the host element to insert into the
  // DOM. Call after `configure(...)` so the first render sees injected deps.
  mount(): HTMLElement {
    if (!this.rendered) {
      this.rendered = true;
      this.injectStyles();
      this.render();
    }
    return this.host;
  }

  // True once the first render has happened. Guards data-driven re-renders that
  // may resolve before `mount()` (then the first render picks up the data) or
  // after it (then an explicit `rerender()` is needed).
  protected get isMounted(): boolean {
    return this.rendered;
  }

  // Detaches the locale listener. Call when the host is permanently removed;
  // subclasses override to release their own listeners/subscriptions too.
  destroy(): void {
    document.removeEventListener(LOCALE_CHANGE_EVENT, this.onLocaleChange);
  }

  protected rerender(): void {
    // Preserve the injected <style>; replace only the rendered content.
    for (const child of Array.from(this.root.children)) {
      if (child.tagName !== 'STYLE') child.remove();
    }
    this.render();
  }

  protected abstract render(): void;

  private injectStyles(): void {
    const style = document.createElement('style');
    const own = (this.constructor as typeof BtElement).styles;
    style.textContent = tokensCss + componentsCss + own;
    this.root.append(style);
  }
}
