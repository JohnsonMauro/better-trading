// Use cases for the enhancer on/off settings. Thin orchestration over the
// EnhancerSettingsRepository port; the toggle math lives in the domain.

import type {
  EnhancerSettingsRepository,
  EnhancerSlug,
} from '../../domain/settings/enhancer';
import {withEnhancerEnabled} from '../../domain/settings/enhancer';

export interface SettingsDeps {
  readonly repository: EnhancerSettingsRepository;
}

export function getDisabledEnhancers(
  deps: SettingsDeps,
): Promise<readonly EnhancerSlug[]> {
  return deps.repository.read();
}

// Toggles one enhancer and persists the result, returning the new disabled list
// so callers can update any in-memory gate without a re-read.
export async function setEnhancerEnabled(
  deps: SettingsDeps,
  slug: EnhancerSlug,
  enabled: boolean,
): Promise<readonly EnhancerSlug[]> {
  const disabled = await deps.repository.read();
  const next = withEnhancerEnabled(disabled, slug, enabled);
  await deps.repository.write(next);
  return next;
}
