// A page that was hidden calls back once it is in sight again, and never while it goes away.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { watchPageShownAgain } from './page-shown-again';

afterEach(() => vi.unstubAllGlobals());

describe('watchPageShownAgain', () => {
  it('calls back when the page is seen again, not when it is hidden, and stops when told to', () => {
    const doc = Object.assign(new EventTarget(), { visibilityState: 'visible' });
    vi.stubGlobal('document', doc);
    const onShown = vi.fn();
    const stop = watchPageShownAgain(onShown);

    doc.visibilityState = 'hidden';
    doc.dispatchEvent(new Event('visibilitychange'));
    expect(onShown).not.toHaveBeenCalled();
    doc.visibilityState = 'visible';
    doc.dispatchEvent(new Event('visibilitychange'));
    expect(onShown).toHaveBeenCalledOnce();

    stop();
    doc.dispatchEvent(new Event('visibilitychange'));
    expect(onShown).toHaveBeenCalledOnce();
  });
});
