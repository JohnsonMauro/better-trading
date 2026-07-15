// Folder icon Value Object.
//
// The `id` strings are load-bearing: they are persisted in user storage AND map
// directly to image filenames in `public/`. They must never change — including
// the historical oddballs `poe2-disciple-of-Varashta` (capital V) and
// `poe-2-martial-artist` (hyphenated `poe-2`). See roadmap Fase 2/3 (migration).

import type {TradeSiteVersion} from '../trade-location/trade-site-version';

export type FolderIconKind = 'ascendancy' | 'currency';

export interface FolderIconInfo {
  readonly id: string;
  readonly version: TradeSiteVersion;
  readonly kind: FolderIconKind;
  readonly class: string | null; // ascendancy's base class, null for currency
}

const CATALOG = [
  // ── PoE1 ascendancies ──
  {id: 'slayer', version: '1', kind: 'ascendancy', class: 'duelist'},
  {id: 'gladiator', version: '1', kind: 'ascendancy', class: 'duelist'},
  {id: 'champion', version: '1', kind: 'ascendancy', class: 'duelist'},
  {id: 'assassin', version: '1', kind: 'ascendancy', class: 'shadow'},
  {id: 'saboteur', version: '1', kind: 'ascendancy', class: 'shadow'},
  {id: 'trickster', version: '1', kind: 'ascendancy', class: 'shadow'},
  {id: 'juggernaut', version: '1', kind: 'ascendancy', class: 'marauder'},
  {id: 'berserker', version: '1', kind: 'ascendancy', class: 'marauder'},
  {id: 'chieftain', version: '1', kind: 'ascendancy', class: 'marauder'},
  {id: 'necromancer', version: '1', kind: 'ascendancy', class: 'witch'},
  {id: 'elementalist', version: '1', kind: 'ascendancy', class: 'witch'},
  {id: 'occultist', version: '1', kind: 'ascendancy', class: 'witch'},
  {id: 'deadeye', version: '1', kind: 'ascendancy', class: 'ranger'},
  {id: 'raider', version: '1', kind: 'ascendancy', class: 'ranger'},
  {id: 'pathfinder', version: '1', kind: 'ascendancy', class: 'ranger'},
  {id: 'guardian', version: '1', kind: 'ascendancy', class: 'templar'},
  {id: 'hierophant', version: '1', kind: 'ascendancy', class: 'templar'},
  {id: 'inquisitor', version: '1', kind: 'ascendancy', class: 'templar'},
  {id: 'ascendant', version: '1', kind: 'ascendancy', class: 'scion'},
  // ── PoE1 currency ──
  {id: 'alchemy', version: '1', kind: 'currency', class: null},
  {id: 'chaos', version: '1', kind: 'currency', class: null},
  {id: 'exalt', version: '1', kind: 'currency', class: null},
  {id: 'divine', version: '1', kind: 'currency', class: null},
  {id: 'mirror', version: '1', kind: 'currency', class: null},
  {id: 'card', version: '1', kind: 'currency', class: null},
  {id: 'essence', version: '1', kind: 'currency', class: null},
  {id: 'fossil', version: '1', kind: 'currency', class: null},
  {id: 'map', version: '1', kind: 'currency', class: null},
  {id: 'scarab', version: '1', kind: 'currency', class: null},
  // ── PoE2 ascendancies ──
  {id: 'poe2-titan', version: '2', kind: 'ascendancy', class: 'warrior'},
  {id: 'poe2-warbringer', version: '2', kind: 'ascendancy', class: 'warrior'},
  {
    id: 'poe2-smith-of-kitava',
    version: '2',
    kind: 'ascendancy',
    class: 'warrior',
  },
  {id: 'poe2-infernalist', version: '2', kind: 'ascendancy', class: 'witch'},
  {id: 'poe2-blood-mage', version: '2', kind: 'ascendancy', class: 'witch'},
  {id: 'poe2-lich', version: '2', kind: 'ascendancy', class: 'witch'},
  {id: 'poe2-deadeye', version: '2', kind: 'ascendancy', class: 'ranger'},
  {id: 'poe2-pathfinder', version: '2', kind: 'ascendancy', class: 'ranger'},
  {
    id: 'poe2-chronomancer',
    version: '2',
    kind: 'ascendancy',
    class: 'sorceress',
  },
  {
    id: 'poe2-stormweaver',
    version: '2',
    kind: 'ascendancy',
    class: 'sorceress',
  },
  {
    id: 'poe2-disciple-of-Varashta',
    version: '2',
    kind: 'ascendancy',
    class: 'sorceress',
  },
  {
    id: 'poe2-witch-hunter',
    version: '2',
    kind: 'ascendancy',
    class: 'mercenary',
  },
  {
    id: 'poe2-gemling-legionnaire',
    version: '2',
    kind: 'ascendancy',
    class: 'mercenary',
  },
  {id: 'poe2-tactician', version: '2', kind: 'ascendancy', class: 'mercenary'},
  {id: 'poe2-invoker', version: '2', kind: 'ascendancy', class: 'monk'},
  {
    id: 'poe2-acolyte-of-chayula',
    version: '2',
    kind: 'ascendancy',
    class: 'monk',
  },
  {id: 'poe-2-martial-artist', version: '2', kind: 'ascendancy', class: 'monk'},
  {id: 'poe2-ritualist', version: '2', kind: 'ascendancy', class: 'huntress'},
  {id: 'poe2-amazon', version: '2', kind: 'ascendancy', class: 'huntress'},
  {
    id: 'poe2-spirit-walker',
    version: '2',
    kind: 'ascendancy',
    class: 'huntress',
  },
  // ── PoE2 currency ──
  {id: 'poe2-alchemy', version: '2', kind: 'currency', class: null},
  {id: 'poe2-annul', version: '2', kind: 'currency', class: null},
  {id: 'poe2-artificer', version: '2', kind: 'currency', class: null},
  {id: 'poe2-augment', version: '2', kind: 'currency', class: null},
  {id: 'poe2-chance', version: '2', kind: 'currency', class: null},
  {id: 'poe2-chaos', version: '2', kind: 'currency', class: null},
  {id: 'poe2-divine', version: '2', kind: 'currency', class: null},
  {id: 'poe2-essence', version: '2', kind: 'currency', class: null},
  {id: 'poe2-exalt', version: '2', kind: 'currency', class: null},
  {id: 'poe2-gemcutter', version: '2', kind: 'currency', class: null},
  {id: 'poe2-glassblower', version: '2', kind: 'currency', class: null},
  {id: 'poe2-mirror', version: '2', kind: 'currency', class: null},
  {id: 'poe2-regal', version: '2', kind: 'currency', class: null},
  {id: 'poe2-rune', version: '2', kind: 'currency', class: null},
  {id: 'poe2-transmute', version: '2', kind: 'currency', class: null},
  {id: 'poe2-vaal', version: '2', kind: 'currency', class: null},
  {id: 'poe2-waystone', version: '2', kind: 'currency', class: null},
  {id: 'poe2-wisdom', version: '2', kind: 'currency', class: null},
] as const satisfies readonly FolderIconInfo[];

// A catalog entry with its `id` kept as the exact literal (not widened to
// `string`), so consumers get the `FolderIcon` union for free.
export type FolderIconEntry = (typeof CATALOG)[number];

export type FolderIcon = FolderIconEntry['id'];

const ICON_IDS: ReadonlySet<string> = new Set(CATALOG.map((icon) => icon.id));

export const FOLDER_ICONS: readonly FolderIconEntry[] = CATALOG;

export function isFolderIcon(value: string): value is FolderIcon {
  return ICON_IDS.has(value);
}

export function folderIconsForVersion(
  version: TradeSiteVersion,
): readonly FolderIconEntry[] {
  return CATALOG.filter((icon) => icon.version === version);
}
