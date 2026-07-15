// Parsed representation of a single trade result row. Produced by the DOM
// adapter (Fase 3); consumed by the pure enhancer policies. Values mirror the
// legacy `ItemResultsParsedItem` (enum values kept as string literals).

export type ItemType =
  | 'armor'
  | 'helmet'
  | 'glove'
  | 'boot'
  | 'belt'
  | 'amulet'
  | 'ring'
  | 'shield'
  | 'one-hand-weapon'
  | 'two-hand-weapon'
  | 'unknown';

export interface ParsedItem {
  readonly price: {
    readonly currencySlug: string | null;
    readonly value: number | null;
  };
  readonly socketsCount: number;
  readonly type: ItemType;
  readonly ilvl: number | null;
  readonly seller: {
    readonly accountName: string | null;
    readonly characterName: string | null;
  };
}
