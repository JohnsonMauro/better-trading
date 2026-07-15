// UI: collapses consecutive near-identical results (same seller + item + price)
// under a toggle button on the first of the group. Ported from the legacy
// `regroup-similars` enhancer. State lives entirely in DOM attributes
// (`bt-regroup-hash` / `bt-regroup-state`), so it needs no external store and
// runs per-row as the results stream in.

const HASH_ATTR = 'bt-regroup-hash';
const STATE_ATTR = 'bt-regroup-state';
const GROUP_BUTTON_CLASS = 'bt-group-button';

export type CountLabel = (count: number) => string;

// Processes one freshly rendered result row. If it duplicates an earlier row in
// the same run, it is grouped under that row's toggle button.
export function regroupSimilar(row: HTMLElement, label: CountLabel): void {
  const hash = setItemHash(row);
  const original = findOriginalResult(row, hash);
  if (original.dataset.id === row.dataset.id) return;

  const state = updateToggleButton(original, label);
  row.setAttribute(STATE_ATTR, state);
}

function setItemHash(row: HTMLElement): string {
  const seller = row
    .querySelector('.profile-link [href]')
    ?.getAttribute('href')
    ?.replace(/^\/account\/view-profile\//, '');
  const itemName = row
    .querySelector('.itemHeader')
    ?.textContent?.replace(/superior/i, '');
  const price = row.querySelector('.price')?.textContent;

  const hash = btoa(
    encodeURIComponent(
      [seller, itemName, price]
        .filter(Boolean)
        .join('')
        .replace(/\s/g, '')
        .toLowerCase(),
    ),
  );
  row.setAttribute(HASH_ATTR, hash);
  return hash;
}

function findOriginalResult(row: HTMLElement, hash: string): HTMLElement {
  const previous = row.previousElementSibling as HTMLElement | null;
  if (!previous || previous.getAttribute(HASH_ATTR) !== hash) return row;

  return findOriginalResult(previous, hash);
}

function updateToggleButton(original: HTMLElement, label: CountLabel): string {
  const button =
    original.querySelector<HTMLButtonElement>(`.${GROUP_BUTTON_CLASS}`) ??
    injectToggleButton(original);
  if (!button) return 'hidden';

  const count = button.dataset.count
    ? Number.parseInt(button.dataset.count, 10) + 1
    : 1;
  button.dataset.count = String(count);
  button.textContent = label(count);

  return button.dataset.state ?? 'hidden';
}

function injectToggleButton(original: HTMLElement): HTMLButtonElement | null {
  const target = original.querySelector('.details .btns');
  if (!target) return null;

  const button = document.createElement('button');
  button.type = 'button';
  button.classList.add('btn', 'btn-default', GROUP_BUTTON_CLASS);
  button.dataset.state = 'hidden';
  button.addEventListener('click', handleToggleClick);

  const wrapper = document.createElement('span');
  wrapper.append(button);
  target.append(wrapper);

  return button;
}

function handleToggleClick(event: MouseEvent): void {
  const button = event.currentTarget as HTMLButtonElement;
  const result = button.closest<HTMLElement>('[bt-enhanced]');
  const hash = result?.getAttribute(HASH_ATTR);
  if (!result || !hash) return;

  const state = button.dataset.state === 'hidden' ? 'visible' : 'hidden';
  button.dataset.state = state;
  toggleSimilarResults(result, state, hash);
}

function toggleSimilarResults(
  result: HTMLElement,
  state: string,
  hash: string,
): void {
  const next = result.nextElementSibling as HTMLElement | null;
  if (!next || next.getAttribute(HASH_ATTR) !== hash) return;

  next.setAttribute(STATE_ATTR, state);
  toggleSimilarResults(next, state, hash);
}
