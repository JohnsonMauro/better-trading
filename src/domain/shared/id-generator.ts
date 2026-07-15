// Port: generates unique ids for new entities. Keeps `Math.random()`/`Date.now`
// out of the pure domain. The default adapter reproduces the legacy scheme
// (base36 random + base36 timestamp) so ids stay format-compatible.

export interface IdGenerator {
  generate(): string;
}
