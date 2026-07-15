import {afterEach, describe, expect, it, vi} from 'vitest';
import {ResultObserver} from './result-observer';
import type {ParsedItem} from '../../domain/item-results/item';

function setResults(rowsHtml: string): void {
  document.body.innerHTML = `<div id="trade"></div><div class="resultset">${rowsHtml}</div>`;
}

const ROW =
  '<div class="row" data-id="abc"><div class="icon"><img src="https://web.poecdn.com/image/Art/2DItems/Rings/x.png"></div></div>';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('ResultObserver', () => {
  it('parses and enhances each unmarked row, then marks it', async () => {
    setResults(ROW + ROW);
    const seen: ParsedItem[] = [];
    const observer = new ResultObserver((_row, item) => {
      seen.push(item);
    });

    await observer.enhanceNewRows();

    expect(seen).toHaveLength(2);
    expect(seen[0]?.type).toBe('ring');
    expect(document.querySelectorAll('.row[bt-enhanced]')).toHaveLength(2);
  });

  it('does not re-enhance already marked rows', async () => {
    setResults(ROW);
    const handler = vi.fn();
    const observer = new ResultObserver(handler);

    await observer.enhanceNewRows();
    await observer.enhanceNewRows();

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('skips the batch when the first row is an exchange row', async () => {
    setResults('<div class="row exchange" data-id="ex"></div>');
    const handler = vi.fn();
    const observer = new ResultObserver(handler);

    await observer.enhanceNewRows();

    expect(handler).not.toHaveBeenCalled();
    expect(document.querySelector('.row[bt-enhanced]')).toBeNull();
  });

  it('connect returns false when the trade app is absent', () => {
    document.body.innerHTML = '<div class="resultset"></div>';
    expect(new ResultObserver(vi.fn()).connect()).toBe(false);
  });

  it('enhances rows appended after connect (via MutationObserver)', async () => {
    document.body.innerHTML =
      '<div id="trade"></div><div class="resultset"></div>';
    const handler = vi.fn();
    const observer = new ResultObserver(handler);
    expect(observer.connect()).toBe(true);

    document.querySelector('.resultset')!.innerHTML = ROW;
    await vi.waitFor(() => expect(handler).toHaveBeenCalledTimes(1));

    observer.disconnect();
  });
});
