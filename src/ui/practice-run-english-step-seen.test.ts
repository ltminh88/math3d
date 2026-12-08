// The English daily step hands the item draw what the child saw — the skill's
// stored `seen`, the previous run and this run's shown fingerprints, each in
// its own list — and adds the shown item to the run's list, like the island
// round and the skill step do.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EnglishSkillId } from '../english/english-types';
import type { FactKey } from '../learning/fact-key';
import { NO_LAST_RUN } from '../learning/last-run-items';
import { newFactStat } from '../learning/leitner-box';
import { mulberry32 } from '../learning/seeded-rng';
import type { PracticeRunState } from './practice-run';
import { renderEnglishItemStep } from './practice-run-english-step';

const mount = vi.fn(
  (_opts: {
    seen?: readonly number[];
    previous?: readonly number[];
    shown?: readonly number[];
  }) => ({
    destroy: () => {},
    fingerprint: 77,
  }),
);

vi.mock('./english/english-daily-item', () => ({
  englishItemHtml: () => '',
  mountEnglishDailyItem: (opts: {
    seen?: readonly number[];
    previous?: readonly number[];
    shown?: readonly number[];
  }) => mount(opts),
}));
vi.mock('./dialog', () => ({ openDialog: () => {} }));

describe('renderEnglishItemStep (seen)', () => {
  afterEach(() => mount.mockClear());

  it('draws against stored seen + this run’s shown, then remembers the shown item', async () => {
    const key = 'sk:en-words-a-d' as FactKey;
    const run = {
      keys: [key],
      index: 0,
      store: {
        getSnapshot: () => ({ factStats: { [key]: { ...newFactStat(), seen: [11, 12] } } }),
      },
      alreadyCounted: false,
      kind: 'daily',
      lastRun: NO_LAST_RUN,
      rng: mulberry32(1),
      signal: new AbortController(),
      shown: [5],
      current: null,
    } as unknown as PracticeRunState;
    await renderEnglishItemStep(
      key,
      'en-words-a-d' as EnglishSkillId,
      'Luyện tập',
      false,
      () => run,
      {
        onAnswered: () => {},
        onNext: () => {},
        onLeave: () => {},
      },
    );
    expect(mount).toHaveBeenCalledTimes(1);
    expect(mount.mock.calls[0]?.[0].seen).toEqual([11, 12]);
    expect(mount.mock.calls[0]?.[0].previous).toEqual([]);
    expect(mount.mock.calls[0]?.[0].shown).toEqual([5]);
    expect(run.shown).toEqual([5, 77]);
  });
});
