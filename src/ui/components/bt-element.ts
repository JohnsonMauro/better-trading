// Base class for the extension's Web Components. Attaches an open shadow root
// and injects the shared design tokens plus the component's own styles, keeping
// our UI fully isolated from the trade site's CSS (and vice-versa).
//
// Subclasses set a static `styles` string and implement `render()`. Lifecycle:
// `connectedCallback` renders once on first insertion; call `rerender()` to
// rebuild after state changes.

import {tokensCss} from '../styles/tokens';

export abstract class BtElement extends HTMLElement {
  protected readonly root: ShadowRoot;
  private rendered = false;

  static styles = '';

  constructor() {
    super();
    this.root = this.attachShadow({mode: 'open'});
  }

  connectedCallback(): void {
    if (this.rendered) return;
    this.rendered = true;
    this.injectStyles();
    this.render();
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
