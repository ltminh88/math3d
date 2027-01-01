// A run of a reading stage: two texts, four questions about each in a row, and never a text of the
// run before. The step the child has reached decides how many answers stand in the text itself and
// how many have to be worked out.
import { describe, expect, it } from 'vitest';
import { skillKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import { rememberSeen } from '../learning/recent-items';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import { isReadingItem, type ReadingItem } from './reading-question';
import { planReadingRun } from './reading-run';
import type { ReadingQuestion, ReadingText } from './reading-text';

const STAGE = 1;
const KEY = skillKey('viet3-stage1');

const question = (ask: string): ReadingQuestion => ({
  ask,
  right: `${ask} đúng`,
  wrong: [`${ask} sai`, `${ask} nhầm`],
  told: [1, 2],
});
/** Eighteen texts, as many as a stage has; every text asks the same things in the same words. */
const TEXTS: readonly ReadingText[] = Array.from({ length: 18 }, (_, i) => ({
  title: `Bài ${i + 1}`,
  paragraphs: [['Một câu.', 'Hai câu.']],
  plain: [question('Ai?'), question('Ở đâu?'), question('Cái gì?')],
  deep: [question('Vì sao?'), question('Việc nào trước?'), question('Học được gì?')],
}));

const BOX: Readonly<Record<SkillTier, number>> = { 1: 1, 2: 3, 3: 5 };

function run(
  seed: number,
  {
    tier = 1,
    previous = [],
    seen = [],
  }: Partial<Record<'previous' | 'seen', number[]>> & {
    tier?: SkillTier;
  } = {},
  texts = TEXTS,
) {
  const stat = { box: BOX[tier], seen } as unknown as FactStat;
  const plans = planReadingRun(
    {
      stats: () => ({ [KEY]: stat }),
      sessionNo: 1,
      rng: mulberry32(seed),
      planSession: () => [],
      record: () => {},
      lastRun: { previous, record: () => {} },
    },
    STAGE,
    texts,
  );
  return plans.map((plan) => plan.item as ReadingItem);
}

const titles = (items: readonly ReadingItem[]) => items.map(({ text }) => text.title);
const asked = (items: readonly ReadingItem[]) => items.map(({ story }) => story.params?.ask);
const printsOf = (items: readonly ReadingItem[]) => items.map(itemFingerprint);

describe('a run of a reading stage', () => {
  it('asks four questions in a row about each of two texts', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const items = run(seed);
      expect(items).toHaveLength(8);
      expect(items.every(isReadingItem)).toBe(true);
      const [first, second] = [titles(items.slice(0, 4)), titles(items.slice(4))];
      expect(new Set(first).size, `seed ${seed}`).toBe(1);
      expect(new Set(second).size, `seed ${seed}`).toBe(1);
      expect(first[0]).not.toBe(second[0]);
      for (const four of [items.slice(0, 4), items.slice(4)])
        expect(new Set(asked(four)).size, `seed ${seed}`).toBe(4);
    }
  });

  it.each([
    [1, 3],
    [2, 2],
    [3, 1],
  ] as const)(
    'at step %i asks %i of the four about what stands in the text, and those first',
    (tier, plain) => {
      const standsInTheText = ['Ai?', 'Ở đâu?', 'Cái gì?'];
      for (let seed = 1; seed <= 50; seed++) {
        const items = run(seed, { tier });
        for (const four of [items.slice(0, 4), items.slice(4)])
          expect(
            asked(four).map((ask) => standsInTheText.includes(String(ask))),
            `seed ${seed}`,
          ).toEqual([0, 1, 2, 3].map((i) => i < plain));
      }
    },
  );

  it('asks them in the order the table has them, which is the order of the text', () => {
    const order = ['Ai?', 'Ở đâu?', 'Cái gì?', 'Vì sao?', 'Việc nào trước?', 'Học được gì?'];
    for (const tier of [1, 2, 3] as const)
      for (let seed = 1; seed <= 50; seed++) {
        const items = run(seed, { tier });
        for (const four of [items.slice(0, 4), items.slice(4)]) {
          const places = asked(four).map((ask) => order.indexOf(String(ask)));
          expect(places, `seed ${seed}`).toEqual([...places].sort((a, b) => a - b));
        }
      }
  });

  it('asks every question of a text sooner or later', () => {
    for (const tier of [1, 2, 3] as const) {
      const met = new Set<unknown>();
      for (let seed = 1; seed <= 60; seed++)
        for (const ask of asked(run(seed, { tier }))) met.add(ask);
      expect(met.size, `step ${tier}`).toBe(6);
    }
  });

  it('brings no text of the run before, whatever step it was played at and however early it was left', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const before = run(seed, { tier: 1 });
      for (const shown of [before, [before[0] as ReadingItem]]) {
        const after = run(seed + 1000, { tier: 2, previous: printsOf(shown) });
        for (const title of titles(shown))
          expect(titles(after), `seed ${seed}`).not.toContain(title);
      }
    }
  });

  it('goes through all eighteen texts before one comes back', () => {
    for (let seed = 1; seed <= 20; seed++) {
      let remembered = {} as FactStat;
      let previous: number[] = [];
      const met: string[] = [];
      for (let played = 0; played < 9; played++) {
        const items = run(seed * 100 + played, { seen: remembered.seen ?? [], previous });
        previous = printsOf(items);
        for (const print of previous) remembered = rememberSeen(remembered, print, KEY);
        met.push(...new Set(titles(items)));
      }
      expect(new Set(met).size, `seed ${seed}`).toBe(18);
    }
  });

  it('asks about a text met again what it has not asked yet', () => {
    let metAgain = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const first = run(seed, { tier: 2 }).slice(0, 4);
      const again = run(seed + 5000, { tier: 2, seen: printsOf(first) }, TEXTS.slice(0, 2));
      const same = again.filter(({ text }) => text === first[0]?.text);
      if (!same.length) continue;
      metAgain++;
      // Two of its three plain questions and two of its three deep ones: one of each comes back.
      const twice = asked(same).filter((ask) => asked(first).includes(ask));
      expect(twice, `seed ${seed}`).toHaveLength(2);
    }
    expect(metAgain).toBeGreaterThan(20);
  });

  it('puts the right answer in every place', () => {
    const places = new Set<number>();
    for (let seed = 1; seed <= 20; seed++)
      for (const { steps } of run(seed)) {
        const [step] = steps;
        if (step?.kind === 'choice') places.add(step.options.findIndex((one) => one.correct));
      }
    expect([...places].sort()).toEqual([0, 1, 2]);
  });
});
