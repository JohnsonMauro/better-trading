// `<bt-settings>` — the Settings tab: a checkbox per toggleable item-result
// enhancer. Shadow-DOM view (our own styled chrome, no cloned site markup).
// Ported from the legacy about-page enhancer toggles. On change it persists via
// the settings use case and reports the new disabled list so the composition
// root can update the live enhancement gate. `pinnable` is always on, so it has
// no row here (matches the legacy, which had no slug for it).

import {BtElement} from '../components/bt-element';
import {t} from '../i18n/t';
import {
  ENHANCER_SLUGS,
  type EnhancerSlug,
} from '../../domain/settings/enhancer';
import type {SettingsDeps} from '../../application/settings/enhancer-settings';
import {
  getDisabledEnhancers,
  setEnhancerEnabled,
} from '../../application/settings/enhancer-settings';

export interface SettingsViewDeps {
  readonly settings: SettingsDeps;
  onChange(disabled: readonly EnhancerSlug[]): void;
}

export class BtSettingsView extends BtElement {
  static override styles = `
    :host { display: block; }
    .bt-settings-title {
      margin: 0 0 var(--bt-space-y);
      font-family: var(--bt-font-primary);
      font-size: 15px;
      color: var(--bt-white);
    }
    .bt-settings-option {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 6px 0;
      cursor: pointer;
      border-bottom: 1px solid var(--bt-gray);
    }
    .bt-settings-option:last-child { border-bottom: none; }
    .bt-settings-option input { margin-top: 2px; cursor: pointer; }
    .bt-settings-option span { flex: 1; }
  `;

  private deps: SettingsViewDeps | null = null;
  private disabled: readonly EnhancerSlug[] = [];

  configure(deps: SettingsViewDeps): void {
    this.deps = deps;
    void this.refresh();
  }

  async refresh(): Promise<void> {
    if (!this.deps) return;
    this.disabled = await getDisabledEnhancers(this.deps.settings);
    if (this.isConnected) this.rerender();
  }

  protected render(): void {
    const wrapper = document.createElement('div');

    const title = document.createElement('h2');
    title.className = 'bt-settings-title';
    title.textContent = t('settings.title');
    wrapper.append(title);

    for (const slug of ENHANCER_SLUGS) wrapper.append(this.renderOption(slug));

    this.root.append(wrapper);
  }

  private renderOption(slug: EnhancerSlug): HTMLElement {
    // A wrapping <label> associates the checkbox with its text within this
    // shadow root (IDREF associations don't cross shadow boundaries).
    const label = document.createElement('label');
    label.className = 'bt-settings-option';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !this.disabled.includes(slug);
    checkbox.addEventListener(
      'change',
      () => void this.handleToggle(slug, checkbox.checked),
    );

    const text = document.createElement('span');
    text.textContent = t(`settings.${slug}`);

    label.append(checkbox, text);
    return label;
  }

  private async handleToggle(
    slug: EnhancerSlug,
    enabled: boolean,
  ): Promise<void> {
    if (!this.deps) return;
    this.disabled = await setEnhancerEnabled(this.deps.settings, slug, enabled);
    this.deps.onChange(this.disabled);
  }
}

export const BT_SETTINGS_TAG = 'bt-settings';

export function defineSettingsView(): void {
  if (!customElements.get(BT_SETTINGS_TAG))
    customElements.define(BT_SETTINGS_TAG, BtSettingsView);
}
