// Inline SVG icons for the injected UI. The extension ships no icon webfont
// (legacy used a CDN-hosted FontAwesome, which MV3's CSP forbids), so these are
// hand-authored line icons built via `createElementNS` — no innerHTML, no
// network. They approximate the legacy FontAwesome glyphs (folder-open,
// history, thumbtack, cog, angle-right) closely enough to read the same.
//
// Every icon is 24×24, sized to `1em`, and inherits color via `currentColor`,
// so a parent's `color` and `font-size` drive it.

const SVG_NS = 'http://www.w3.org/2000/svg';

export type IconName =
  'bookmarks' | 'history' | 'pinned' | 'settings' | 'collapse';

interface IconSpec {
  readonly children: ReadonlyArray<
    readonly [tag: string, attrs: Readonly<Record<string, string | number>>]
  >;
}

const ICONS: Record<IconName, IconSpec> = {
  // folder-open
  bookmarks: {
    children: [
      [
        'path',
        {
          d: 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z',
        },
      ],
    ],
  },
  // clock / history
  history: {
    children: [
      ['circle', {cx: 12, cy: 12, r: 9}],
      ['path', {d: 'M12 7v5l3 3'}],
    ],
  },
  // thumbtack / pin
  pinned: {
    children: [
      ['path', {d: 'M9 3h6'}],
      ['path', {d: 'M10 3v5l-2 3v2h8v-2l-2-3V3'}],
      ['path', {d: 'M12 15v6'}],
    ],
  },
  // cog / gear
  settings: {
    children: [
      ['circle', {cx: 12, cy: 12, r: 3}],
      [
        'path',
        {
          d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
        },
      ],
    ],
  },
  // angle-right (collapse toward the right edge)
  collapse: {
    children: [['path', {d: 'M9 18l6-6-6-6'}]],
  },
};

export function icon(name: IconName): SVGElement {
  const spec = ICONS[name];
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '1em');
  svg.setAttribute('height', '1em');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const [tag, attrs] of spec.children) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs))
      el.setAttribute(key, String(value));
    svg.append(el);
  }
  return svg;
}
