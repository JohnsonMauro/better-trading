// Dependencies every bookmarks use-case needs, injected by the composition root.
// Application depends only on domain ports — never on concrete adapters.

import type {BookmarksRepository} from '../../domain/bookmarks/bookmarks-repository';
import type {Clock} from '../../domain/shared/clock';
import type {IdGenerator} from '../../domain/shared/id-generator';

export interface BookmarksDeps {
  readonly repository: BookmarksRepository;
  readonly clock: Clock;
  readonly idGenerator: IdGenerator;
}
