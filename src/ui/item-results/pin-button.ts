// UI enhancer step (light DOM): appends a Pin/Unpin button to a trade result
// row's button group. Ported from the legacy `pinnable.renderPinButton` — same
// site button classes (`btn btn-default`) plus our `bt-pin-button`, and the two
// labels stacked so CSS can flip them based on the row's `bt-pinned` class. Runs
// per row in the result-observer handler alongside the other decorations.

import type {PinnedItemsStore} from './pinned-items-store';

export interface PinButtonLabels {
  readonly pin: string;
  readonly unpin: string;
}

export function renderPinButton(
  row: HTMLElement,
  store: PinnedItemsStore,
  labels: PinButtonLabels,
): void {
  const buttonGroup = row.querySelector('.details .btns');
  if (!buttonGroup) return;

  const button = document.createElement('button');
  button.type = 'button';
  // Site button styles, then our overrides.
  button.classList.add('btn', 'btn-default', 'bt-pin-button');
  button.append(
    labelSpan('bt-pin-button-unpinned', labels.pin),
    labelSpan('bt-pin-button-pinned', labels.unpin),
  );
  button.addEventListener('click', () => store.toggle(row));

  // Wrap for layout parity with sibling buttons.
  const wrapper = document.createElement('span');
  wrapper.append(button);
  buttonGroup.append(wrapper);
}

function labelSpan(className: string, text: string): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = text;
  return span;
}
