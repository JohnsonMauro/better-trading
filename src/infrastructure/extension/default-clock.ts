// Real Clock adapter. Emits the same UTC string format the legacy app persisted.

import type {Clock} from '../../domain/shared/clock';

export const systemClock: Clock = {
  nowUtcString: () => new Date().toUTCString(),
};
