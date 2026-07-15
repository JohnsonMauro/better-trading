// Chaos-equivalence ratios sourced from poe.ninja's currency overview.
// Maps a currency slug -> how many Chaos Orbs it is worth.

import {slugify} from '../shared/slugify';

export type ChaosRatios = Readonly<Record<string, number>>;

export interface PoeNinjaCurrencyLine {
  currencyTypeName: string;
  chaosEquivalent: number;
}

export interface PoeNinjaCurrencyPayload {
  lines: PoeNinjaCurrencyLine[];
}

export function parseChaosRatios(
  payload: PoeNinjaCurrencyPayload,
): ChaosRatios {
  const ratios: Record<string, number> = {};
  for (const line of payload.lines) {
    ratios[slugify(line.currencyTypeName)] = line.chaosEquivalent;
  }
  return ratios;
}
