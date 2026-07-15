import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {
  type BtSettingsView,
  BT_SETTINGS_TAG,
  defineSettingsView,
} from './settings-view';
import type {
  EnhancerSettingsRepository,
  EnhancerSlug,
} from '../../domain/settings/enhancer';

class InMemoryEnhancerSettings implements EnhancerSettingsRepository {
  disabled: readonly EnhancerSlug[];

  constructor(initial: readonly EnhancerSlug[] = []) {
    this.disabled = initial;
  }

  read(): Promise<readonly EnhancerSlug[]> {
    return Promise.resolve(this.disabled);
  }

  write(disabled: readonly EnhancerSlug[]): Promise<void> {
    this.disabled = disabled;
    return Promise.resolve();
  }
}

// Flush the async use-case chain (read/write awaits + the handler's await).
function flush(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function mountView(
  repository: EnhancerSettingsRepository,
  onChange = vi.fn(),
): Promise<BtSettingsView> {
  const view = document.createElement(BT_SETTINGS_TAG) as BtSettingsView;
  document.body.append(view);
  view.configure({settings: {repository}, onChange});
  await flush();
  return view;
}

beforeEach(() => {
  defineSettingsView();
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('BtSettingsView', () => {
  it('renders a checkbox per enhancer, checked when enabled', async () => {
    const view = await mountView(
      new InMemoryEnhancerSettings(['maximum-sockets']),
    );

    const boxes = view.shadowRoot!.querySelectorAll<HTMLInputElement>(
      'input[type="checkbox"]',
    );
    expect(boxes).toHaveLength(4);
    // maximum-sockets is the 2nd slug and is disabled → unchecked.
    expect(boxes[0]!.checked).toBe(true);
    expect(boxes[1]!.checked).toBe(false);
  });

  it('persists a toggle and reports the new disabled list', async () => {
    const repository = new InMemoryEnhancerSettings();
    const onChange = vi.fn();
    const view = await mountView(repository, onChange);

    const first = view.shadowRoot!.querySelector<HTMLInputElement>(
      'input[type="checkbox"]',
    )!;
    first.checked = false;
    first.dispatchEvent(new Event('change'));
    await flush();

    expect(repository.disabled).toEqual(['equivalent-pricings']);
    expect(onChange).toHaveBeenCalledWith(['equivalent-pricings']);
  });

  it('re-enabling removes the slug from the disabled list', async () => {
    const repository = new InMemoryEnhancerSettings(['regroup-similars']);
    const onChange = vi.fn();
    const view = await mountView(repository, onChange);

    const last = [
      ...view.shadowRoot!.querySelectorAll<HTMLInputElement>(
        'input[type="checkbox"]',
      ),
    ].at(-1)!;
    expect(last.checked).toBe(false);

    last.checked = true;
    last.dispatchEvent(new Event('change'));
    await flush();

    expect(repository.disabled).toEqual([]);
    expect(onChange).toHaveBeenCalledWith([]);
  });
});
