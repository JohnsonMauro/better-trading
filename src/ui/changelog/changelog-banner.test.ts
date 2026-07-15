import {afterEach, describe, expect, it, vi} from 'vitest';
import {
  defineChangelogBanner,
  BT_CHANGELOG_TAG,
  type BtChangelogBanner,
  type ChangelogBannerDeps,
} from './changelog-banner';
import type {Changelog} from './types';

const changelog: Changelog = {
  slug: '2-0-0-rewrite',
  title: 'The Rewrite',
  sections: [
    {
      heading: 'Features',
      items: ['Native Web Components', 'Zero runtime deps'],
    },
  ],
};

function makeDeps(dismissed = false): {
  deps: ChangelogBannerDeps;
  dismissedSlugs: string[];
} {
  const dismissedSlugs: string[] = [];
  return {
    dismissedSlugs,
    deps: {
      changelog,
      isDismissed: () => Promise.resolve(dismissed),
      dismiss: (slug) => {
        dismissedSlugs.push(slug);
        return Promise.resolve();
      },
    },
  };
}

async function mount(deps: ChangelogBannerDeps): Promise<BtChangelogBanner> {
  defineChangelogBanner();
  const banner = document.createElement(BT_CHANGELOG_TAG) as BtChangelogBanner;
  document.body.append(banner);
  await banner.configure(deps);
  return banner;
}

const shadow = (banner: BtChangelogBanner) => banner.shadowRoot!;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('BtChangelogBanner', () => {
  it('shows the headline for an undismissed changelog', async () => {
    const banner = await mount(makeDeps().deps);
    expect(
      shadow(banner).querySelector('.bt-changelog-title')?.textContent,
    ).toContain('The Rewrite');
  });

  it('stays hidden when already dismissed', async () => {
    const banner = await mount(makeDeps(true).deps);
    expect(shadow(banner).querySelector('.bt-changelog')).toBeNull();
  });

  it('expands to show sections and items', async () => {
    const banner = await mount(makeDeps().deps);
    // [details, dismiss] — details is first.
    shadow(banner)
      .querySelectorAll<HTMLButtonElement>('.bt-changelog-head button')[0]!
      .click();

    expect(
      shadow(banner).querySelector('.bt-changelog-body h4')?.textContent,
    ).toBe('Features');
    expect(
      shadow(banner).querySelectorAll('.bt-changelog-body li'),
    ).toHaveLength(2);
  });

  it('persists dismissal and hides', async () => {
    const {deps, dismissedSlugs} = makeDeps();
    const banner = await mount(deps);

    shadow(banner)
      .querySelectorAll<HTMLButtonElement>('.bt-changelog-head button')[1]!
      .click();

    await vi.waitFor(() =>
      expect(shadow(banner).querySelector('.bt-changelog')).toBeNull(),
    );
    expect(dismissedSlugs).toEqual(['2-0-0-rewrite']);
  });
});
