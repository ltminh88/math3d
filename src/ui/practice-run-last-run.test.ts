// A practice run's steps draw around the previous
// run of the scope and record each item the moment it shows.
import { describe, expect, it, vi } from 'vitest';
import type { FactKey } from '../learning/fact-key';
import { newFactStat } from '../learning/leitner-box';
import { mulberry32 } from '../learning/seeded-rng';
import { itemFingerprint } from '../practice/item-fingerprint';
import { itemForSkill } from '../practice/item-for-skill';
import { tableFormFingerprint } from '../quiz/table-question-forms';
import { renderQuizItemStep } from './practice-run-quiz-step';
import { renderSkillItemStep } from './practice-run-skill-step';
import type { PracticeRunState } from './practice-run-types';

vi.mock('./dialog', () => ({ openDialog: () => {} }));
vi.mock('./daily-quiz-item', () => ({ quizItemHtml: () => '', mountQuizItem: () => () => null }));
vi.mock('./daily-skill-item', async (importActual) => ({
  ...(await importActual<typeof import('./daily-skill-item')>()),
  skillItemHtml: () => '',
  mountSkillItem: () => ({ destroy: () => {} }),
}));

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);
const cb = { onAnswered: () => {}, onNext: () => {}, onLeave: () => {} };

function fakeRun(key: string, seed: number, stats: object, previous: number[]) {
  const recorded: number[] = [];
  const run = {
    keys: [key],
    index: 0,
    plan: null,
    store: { getSnapshot: () => ({ factStats: stats }) },
    rng: mulberry32(seed),
    shown: [],
    signal: new AbortController(),
    current: null,
    kind: 'lesson',
    alreadyCounted: false,
    lastRun: { previous, record: (fp: number) => recorded.push(fp) },
  } as unknown as PracticeRunState;
  return { run, recorded };
}

describe('practice run steps and the last run', () => {
  it('a skill item draws around the previous run and is recorded when shown', () => {
    const rng = mulberry32(20261113);
    const pool = new Set<number>();
    for (let i = 0; i < 2000; i++)
      pool.add(itemFingerprint(itemForSkill('money-recognize', rng, 1)));
    const [a, b, c, d] = [...pool].sort((x, y) => x - y) as [number, number, number, number];
    for (const seed of SEEDS) {
      const { run, recorded } = fakeRun('sk:money-recognize', seed, {}, [a, b, c]);
      renderSkillItemStep(
        'sk:money-recognize' as FactKey,
        'money-recognize',
        '',
        false,
        () => run,
        cb,
      );
      expect(run.plan && itemFingerprint(run.plan.item), `seed ${seed}`).toBe(d);
      expect(recorded).toEqual([d]);
      expect(run.shown).toEqual([d]);
    }
  });

  it('a table fact steers off the form the previous run showed and is recorded', () => {
    const key = 'div:12/3';
    const fp = (form: Parameters<typeof tableFormFingerprint>[1]) =>
      tableFormFingerprint(key, form);
    const all = [
      fp('direct'),
      fp('find-factor-a'),
      fp('find-factor-b'),
      fp('div-link'),
      fp('groups'),
      fp('which-fact'),
    ];
    const stats = { [key]: { ...newFactStat(), box: 2, seen: all } };
    for (const seed of SEEDS) {
      const { run, recorded } = fakeRun(
        key,
        seed,
        stats,
        all.filter((f) => f !== fp('groups')),
      );
      renderQuizItemStep(key as FactKey, '', false, () => run, cb);
      expect(recorded, `seed ${seed}`).toEqual([fp('groups')]);
      expect(run.shown).toEqual([fp('groups')]);
    }
  });
});
