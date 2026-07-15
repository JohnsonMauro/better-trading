// Structured changelog shape produced by scripts/changelog.mjs at build time
// and consumed by the changelog banner.

export interface ChangelogSection {
  readonly heading: string;
  readonly items: readonly string[];
}

export interface Changelog {
  readonly slug: string;
  readonly title: string;
  readonly sections: readonly ChangelogSection[];
}
