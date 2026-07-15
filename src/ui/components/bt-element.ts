// Base class for the extension's Web Components. Attaches an open shadow root
// and injects the shared design tokens plus the component's own styles, keeping
// our UI fully isolated from the trade site's CSS (and vice-versa).
//
// Subclasses set a static `styles` string and implement `render()`. Lifecycle:
// `connectedCallback` renders once on first insertion; call `rerender()` to
// rebuild after state changes.

import {tokensCss} from '../styles/tokens';
import {LOCALE_CHANGE_EVENT} from '../i18n/locale-controller';

export abstract class BtElement extends HTMLElement {
  protected readonly root: ShadowRoot;
  private rendered = false;

  static styles = '';

  // Re-render on locale change, deferred to a microtask so it runs after the
  // synchronous event dispatch — a parent (e.g. the panel) may detach/re-attach
  // this element during its own handler, and deferring keeps our re-render
  // independent of that ordering.
  private readonly onLocaleChange = (): void => {
    queueMicrotask(() => {
      if (this.rendered) this.rerender();
    });
  };

  constructor() {
    super();
    this.root = this.attachShadow({mode: 'open'});
  }

  connectedCallback(): void {
    document.addEventListener(LOCALE_CHANGE_EVENT, this.onLocaleChange);
    if (this.rendered) return;
    this.rendered = true;
    this.injectStyles();
    this.render();
  }

  disconnectedCallback(): void {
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
    style.textContent = tokensCss + own;
    this.root.append(style);
  }
}
