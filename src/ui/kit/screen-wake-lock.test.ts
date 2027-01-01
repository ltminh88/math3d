// The screen of an iPad goes dark while a child reads a long text without touching it. It is kept
// on while the text is there, asked for again after another app was in front, and never an error
// where the device cannot do it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keepScreenOn } from './screen-wake-lock';

interface Kept {
  readonly released: () => boolean;
}

/** A device that can keep its screen on; `kept` is every lock it gave. */
function device(answer: () => Promise<void> = async () => {}) {
  const kept: Kept[] = [];
  const asked: string[] = [];
  const wakeLock = {
    async request(type: string) {
      asked.push(type);
      await answer();
      let released = false;
      kept.push({ released: () => released });
      return {
        release: async () => {
          released = true;
        },
      };
    },
  };
  return { kept, asked, wakeLock };
}

const page = Object.assign(new EventTarget(), { visibilityState: 'visible' });
function turn(state: 'visible' | 'hidden') {
  page.visibilityState = state;
  page.dispatchEvent(new Event('visibilitychange'));
}

const settled = () => new Promise((done) => setTimeout(done, 0));

beforeEach(() => {
  page.visibilityState = 'visible';
  vi.stubGlobal('document', page);
});
afterEach(() => vi.unstubAllGlobals());

describe('the screen stays on while a long text is read', () => {
  it('asks the device for it at once and gives it back when the child leaves', async () => {
    const { kept, asked, wakeLock } = device();
    vi.stubGlobal('navigator', { wakeLock });
    const reading = new AbortController();
    keepScreenOn(reading.signal);
    await settled();
    expect(asked).toEqual(['screen']);
    expect(kept.map((lock) => lock.released())).toEqual([false]);
    reading.abort();
    await settled();
    expect(kept.map((lock) => lock.released())).toEqual([true]);
  });

  it('asks again each time the page comes back, and no more once the child has left', async () => {
    const { asked, kept, wakeLock } = device();
    vi.stubGlobal('navigator', { wakeLock });
    const reading = new AbortController();
    keepScreenOn(reading.signal);
    await settled();
    turn('hidden');
    await settled();
    expect(asked, 'nothing is asked for a hidden page').toHaveLength(1);
    turn('visible');
    await settled();
    expect(asked).toHaveLength(2);
    reading.abort();
    await settled();
    expect(kept.at(-1)?.released()).toBe(true);
    turn('hidden');
    turn('visible');
    await settled();
    expect(asked).toHaveLength(2);
  });

  it('lets go of a lock that the device gives only after the child has left', async () => {
    let give = (): void => {};
    const { kept, wakeLock } = device(
      () =>
        new Promise<void>((done) => {
          give = done;
        }),
    );
    vi.stubGlobal('navigator', { wakeLock });
    const reading = new AbortController();
    keepScreenOn(reading.signal);
    reading.abort();
    give();
    await settled();
    expect(kept.map((lock) => lock.released())).toEqual([true]);
  });

  it('says nothing where the device cannot do it or refuses', async () => {
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    vi.stubGlobal('navigator', {});
    const first = new AbortController();
    expect(() => keepScreenOn(first.signal)).not.toThrow();
    first.abort();
    const { wakeLock } = device(() => Promise.reject(new Error('the battery is low')));
    vi.stubGlobal('navigator', { wakeLock });
    const second = new AbortController();
    keepScreenOn(second.signal);
    await settled();
    second.abort();
    await settled();
    process.off('unhandledRejection', unhandled);
    expect(unhandled).not.toHaveBeenCalled();
  });

  it('asks for nothing when the child has left already', async () => {
    const { asked, wakeLock } = device();
    vi.stubGlobal('navigator', { wakeLock });
    keepScreenOn(AbortSignal.abort());
    await settled();
    expect(asked).toEqual([]);
  });
});
