// Typed content-script → service-worker messaging. Thin wrapper over
// `runtime.sendMessage` so callers depend on a plain `(message) => Promise`
// instead of the whole extension API. Matches the `SendMessage` port shape
// consumed by MessagingPricingRepository.

import {extensionApi} from './extension-api';

export function sendRuntimeMessage(message: unknown): Promise<unknown> {
  return extensionApi.runtime.sendMessage(message);
}
