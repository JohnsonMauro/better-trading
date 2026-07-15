// Real IdGenerator adapter. Reproduces the legacy uniqueId scheme
// (base36 random + base36 timestamp) so ids stay format-compatible.

import type {IdGenerator} from '../../domain/shared/id-generator';

const RADIX = 36;
const RANDOM_SKIP = 2; // drop the leading "0." from Math.random().toString(36)

export const defaultIdGenerator: IdGenerator = {
  generate: () =>
    Math.random().toString(RADIX).substring(RANDOM_SKIP) +
    Date.now().toString(RADIX),
};
