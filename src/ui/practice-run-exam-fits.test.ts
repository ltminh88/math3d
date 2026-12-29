// Exam fits: a question that does not fit its slot is drawn again, up to
// twenty times, and the skipped questions are recorded nowhere — not in the
// run's shown set, not in the last-run record. Without fits, the draw is
// exactly as before.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Grade1Item } from '../grade1/grade1-item';
import { mulberry32 } from '../learning/seeded-rng';
import { itemFingerprint } from '../practice/item-fingerprint';
import type { PracticeRunState } from './practice-run';

const h = vi.hoisted(() => ({ mounted: [] as { item: Grade1Item }[] }));
vi.mock('./daily-skill-item', async (importActual) => ({
  ...(await importActual<typeof import('./daily-skill-item')>()),
  skillItemHtml: () => '',
  mountSkillItem: (plan: { item: Grade1Item }) => {
    h.mounted.push(plan);
    return { destroy: () => {} };
  },
}));
vi.mock('./dialog', () => ({ openDialog: vi.fn(), closeDialog: vi.fn() }));

const { renderSkillItemStep } = await import('./practice-run-skill-step');

const cb = { onAnswered: () => {}, onNext: () => {}, onLeave: () => {} };

function fakeRun(seed: number, fits?: (item: Grade1Item, index: number) => boolean) {
  const recorded: number[] = [];
  const run = {
    keys: ['sk:g1-count-to-10'],
    index: 0,
    plan: null,
    store: { getSnapshot: () => ({ factStats: {} }) },
    rng: mulberry32(seed),
    shown: [] as number[],
    signal: new AbortController(),
    current: null,
    kind: 'lesson',
    startNote: null,
    alreadyCounted: false,
    lastRun: { previous: [], record: (fp: number) => recorded.push(fp) },
    exam: { tiers: [1], onOutcome: () => {}, ...(fits ? { fits } : {}) },
  } as unknown as PracticeRunState;
  return { run, recorded };
}

const drawFirst = (seed: number, fits?: (item: Grade1Item, index: number) => boolean) => {
  const { run, recorded } = fakeRun(seed, fits);
  renderSkillItemStep('sk:g1-count-to-10', 'g1-count-to-10', 'Câu 1/10', false, () => run, cb);
  return { run, recorded, item: h.mounted.at(-1)?.item as Grade1Item };
};

beforeEach(() => {
  h.mounted = [];
});

describe('exam fits', () => {
  it('300 first questions are never rare when fits says so', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const { item } = drawFirst(seed, (candidate, index) => index !== 0 || !candidate.rare);
      expect(item.rare, `seed ${seed}`).not.toBe(true);
    }
  });

  it('a skipped question is in neither shown nor the last-run record', () => {
    // Find a seed whose first draw is rare, then watch it being skipped.
    let rareSeed = 0;
    for (let seed = 1; seed <= 300 && rareSeed === 0; seed++)
      if (drawFirst(seed).item.rare) rareSeed = seed;
    expect(rareSeed).toBeGreaterThan(0);
    const skipped = drawFirst(rareSeed).item;
    const { run, recorded, item } = drawFirst(
      rareSeed,
      (candidate, index) => index !== 0 || !candidate.rare,
    );
    expect(item.rare).not.toBe(true);
    expect(run.shown).toEqual([itemFingerprint(item)]);
    expect(recorded).toEqual([itemFingerprint(item)]);
    expect(run.shown).not.toContain(itemFingerprint(skipped));
    expect(recorded).not.toContain(itemFingerprint(skipped));
  });

  it('fits always false still shows a question, after at most twenty redraws', () => {
    let calls = 0;
    const { run, recorded, item } = drawFirst(7, () => {
      calls++;
      return false;
    });
    expect(item).toBeDefined();
    expect(calls).toBeLessThanOrEqual(21);
    expect(run.shown).toEqual([itemFingerprint(item)]);
    expect(recorded).toEqual([itemFingerprint(item)]);
  });

  it('without fits the draw is exactly as before', () => {
    const plain = drawFirst(42).item;
    const fitted = drawFirst(42, () => true).item;
    expect(itemFingerprint(fitted)).toBe(itemFingerprint(plain));
  });
});
