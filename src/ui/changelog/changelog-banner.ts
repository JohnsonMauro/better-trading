// `<bt-changelog>` — a dismissible "what's new" banner for the current version.
// Shows once per changelog slug; dismissal is persisted through injected
// callbacks (composition root backs them with extension storage, using the
// legacy `dismissed-changelog` key). Changelog data is pre-rendered at build
// time (see scripts/changelog.mjs), so no markdown runs in the bundle.

import {BtElement} from '../components/bt-element';
import {t} from '../i18n/t';
import type {Changelog} from './types';

export interface ChangelogBannerDeps {
  readonly changelog: Changelog;
  isDismissed(slug: string): Promise<boolean>;
  dismiss(slug: string): Promise<void>;
}

export class BtChangelogBanner extends BtElement {
  static override styles = `
    :host { display: block; }
    .bt-changelog {
      margin-bottom: var(--bt-space-y);
      padding: var(--bt-space-y) var(--bt-space-x);
      border: 1px solid var(--bt-gold-alt);
      border-radius: var(--bt-radius);
      background: var(--bt-gold);
    }
    .bt-changelog-head { display: flex; align-items: center; gap: 6px; }
    .bt-changelog-title { flex: 1; font-family: var(--bt-font-primary); color: var(--bt-white); }
    button { font: inherit; color: var(--bt-beige); background: transparent;
      border: 1px solid var(--bt-gold-alt); border-radius: var(--bt-radius); padding: 2px 6px; cursor: pointer; }
    button:hover { color: var(--bt-white); }
    .bt-changelog-body { margin-top: var(--bt-space-y); }
    .bt-changelog-body h4 { margin: 6px 0 2px; }
    ul { margin: 0; padding-left: 18px; }
  `;

  private deps: ChangelogBannerDeps | null = null;
  private visible = false;
  private expanded = false;

  async configure(deps: ChangelogBannerDeps): Promise<void> {
    this.deps = deps;
    const {slug, title, sections} = deps.changelog;
    this.visible =
      Boolean(slug) &&
      Boolean(title) &&
      sections.length > 0 &&
      !(await deps.isDismissed(slug));
    if (this.isConnected) this.rerender();
  }

  protected render(): void {
    if (!this.deps || !this.visible) return;

    const banner = document.createElement('div');
    banner.className = 'bt-changelog';
    banner.append(this.renderHead());
    if (this.expanded) banner.append(this.renderBody());
    this.root.append(banner);
  }

  private renderHead(): HTMLElement {
    const head = document.createElement('div');
    head.className = 'bt-changelog-head';

    const title = document.createElement('span');
    title.className = 'bt-changelog-title';
    title.textContent = t('changelog.headline', {
      title: this.deps?.changelog.title ?? '',
    });

    head.append(
      title,
      this.button(
        this.expanded ? t('changelog.hide') : t('changelog.details'),
        () => {
          this.expanded = !this.expanded;
          this.rerender();
        },
      ),
      this.button(t('changelog.dismiss'), () => void this.handleDismiss()),
    );
    return head;
  }

  private renderBody(): HTMLElement {
    const body = document.createElement('div');
    body.className = 'bt-changelog-body';

    for (const section of this.deps?.changelog.sections ?? []) {
      if (section.heading) {
        const heading = document.createElement('h4');
        heading.textContent = section.heading;
        body.append(heading);
      }
      const list = document.createElement('ul');
      for (const item of section.items) {
        const li = document.createElement('li');
        li.textContent = item;
        list.append(li);
      }
      body.append(list);
    }
    return body;
  }

  private async handleDismiss(): Promise<void> {
    if (!this.deps) return;
    await this.deps.dismiss(this.deps.changelog.slug);
    this.visible = false;
    this.rerender();
  }

  private button(label: string, onClick: () => void): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = label;
    btn.addEventListener('click', onClick);
    return btn;
  }
}

export const BT_CHANGELOG_TAG = 'bt-changelog';

export function defineChangelogBanner(): void {
  if (!customElements.get(BT_CHANGELOG_TAG))
    customElements.define(BT_CHANGELOG_TAG, BtChangelogBanner);
}
