// Port: a source of "now". Domain/application code never calls `new Date()`
// directly so it stays pure and testable. Adapters supply the real clock.

export interface Clock {
  // Matches the legacy persisted format: `Date.prototype.toUTCString()`
  // (e.g. "Mon, 14 Jul 2026 22:00:00 GMT"). Preserved for storage compatibility.
  nowUtcString(): string;
}
