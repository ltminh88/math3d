// table-facts-compare distractor quality (Math plan Phase 8, review round): no
// form can be solved without doing the maths. The grid answer is never the only
// option missing from the grid, factor-pair options stay inside the tier's tables,
// filter thresholds are round, and equal comparisons are not always swapped twins.
import { describe, expect, it } from 'vitest';
import type { DataTableScene } from '../data/data-scene-types';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import type { ChoiceOption } from '../reasoning/reasoning-types';
import { compareTwo, factorPair, filterThreshold } from './table-facts-compare-generators';
import { gridRead } from './table-grid-read-generator';

const TIERS = [1, 2, 3] as const;
const SEEDS = 3000;
const TABLES: Record<SkillTier, readonly number[]> = {
  1: [2, 5],
  2: [2, 3, 4, 5],
  3: [2, 3, 4, 5, 6, 7, 8, 9],
};

const choiceOptions = (item: PracticeItem): readonly ChoiceOption[] => {
  const step = item.steps[0];
  if (step?.kind !== 'choice') throw new Error('expected a choice step');
  return step.options;
};

describe('grid-read distractors', () => {
  it('always 4 distinct options, and the answer is never the only one missing from the grid', () => {
    for (const tier of TIERS)
      for (let seed = 0; seed < SEEDS; seed++) {
        const where = `t${tier} #${seed}`;
        const item = gridRead(mulberry32(seed), tier);
        const scene = item.scene as DataTableScene;
        const shown = new Set(scene.rows.flat().filter((v): v is number => v !== null));
        const values = choiceOptions(item).map((o) => Number(o.label.params?.n));
        expect(values, where).toHaveLength(4);
        expect(new Set(values).size, where).toBe(4);
        for (const v of values) expect(v, where).toBeGreaterThan(0);
        expect(values.filter((v) => !shown.has(v)).length, where).toBeGreaterThanOrEqual(2);
      }
  });

  it('a grid tag sits only on a printed cell in the hidden cell’s column or row', () => {
    let untagged = 0;
    for (let seed = 0; seed < SEEDS; seed++) {
      const item = gridRead(mulberry32(seed), 3);
      const scene = item.scene as DataTableScene;
      const hidden = scene.hiddenCell as { row: number; col: number };
      const colCells = scene.rows.map((row, i) => (i === hidden.row ? null : row[hidden.col]));
      const rowCells = (scene.rows[hidden.row] ?? []).filter((_, j) => j !== hidden.col);
      for (const o of choiceOptions(item).filter((x) => !x.correct)) {
        const v = Number(o.label.params?.n);
        if (o.misconception === 'grid-wrong-row') expect(colCells).toContain(v);
        else if (o.misconception === 'grid-wrong-column') expect(rowCells).toContain(v);
        else untagged++;
      }
    }
    expect(untagged).toBeGreaterThan(SEEDS);
  });
});

describe('factor-pair distractors', () => {
  it('every option keeps both factors in 2..10 and one factor in the tier’s tables', () => {
    for (const tier of [2, 3] as const)
      for (let seed = 0; seed < SEEDS; seed++) {
        const where = `t${tier} #${seed}`;
        const options = choiceOptions(factorPair(mulberry32(seed), tier));
        expect(options, where).toHaveLength(4);
        for (const o of options) {
          const a = Number(o.label.params?.a);
          const b = Number(o.label.params?.b);
          for (const f of [a, b]) {
            expect(f, where).toBeGreaterThanOrEqual(2);
            expect(f, where).toBeLessThanOrEqual(10);
          }
          expect(TABLES[tier].includes(a) || TABLES[tier].includes(b), `${where} ${a}×${b}`).toBe(
            true,
          );
        }
      }
  });
});

describe('filter-threshold', () => {
  it('the threshold is a multiple of 5, never a result, and exactly two of four pass', () => {
    for (const tier of [2, 3] as const)
      for (let seed = 0; seed < SEEDS; seed++) {
        const where = `t${tier} #${seed}`;
        const step = filterThreshold(mulberry32(seed), tier).steps[0];
        if (step?.kind !== 'multi') throw new Error(where);
        const x = Number(step.prompt.params?.x);
        expect(x % 5, `${where} x=${x}`).toBe(0);
        const values = step.options.map((o) => {
          const [a, b] = String(o.label.params?.expr).split(' × ').map(Number);
          return (a as number) * (b as number);
        });
        expect(values, where).not.toContain(x);
        expect(
          step.options.filter((o) => o.correct),
          where,
        ).toHaveLength(2);
      }
  });
});

describe('compare-two equal items', () => {
  const factors = (expr: string): string =>
    expr
      .split(' × ')
      .map(Number)
      .sort((a, b) => a - b)
      .join('×');

  it('compare-two is sometimes equal and a wrong sign from the first numbers is tagged', () => {
    const signKey = (x: number, y: number) => (x < y ? 'cmpLt' : x === y ? 'cmpEq' : 'cmpGt');
    let equal = 0;
    let tagged = 0;
    for (let seed = 0; seed < 1000; seed++) {
      const item = compareTwo(mulberry32(seed), 1);
      const options = choiceOptions(item);
      if (options.find((o) => o.correct)?.label.key === 'cmpEq') equal++;
      const p = item.story.params ?? {};
      const naive = signKey(
        Number(String(p.left).split(' ')[0]),
        Number(String(p.right).split(' ')[0]),
      );
      for (const o of options.filter((x) => !x.correct)) {
        expect(o.misconception).toBe(o.label.key === naive ? 'compare-factors' : 'wrong-sign');
        if (o.misconception === 'compare-factors') tagged++;
      }
    }
    expect(equal).toBeGreaterThan(100);
    expect(tagged).toBeGreaterThan(100);
  });

  it('from T2, at least half of the equal items are not a swapped pair', () => {
    for (const tier of [2, 3] as const) {
      let equal = 0;
      let twins = 0;
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = compareTwo(mulberry32(seed), tier);
        if (choiceOptions(item).find((o) => o.correct)?.label.key !== 'cmpEq') continue;
        equal++;
        const p = item.story.params ?? {};
        if (factors(String(p.left)) === factors(String(p.right))) twins++;
      }
      expect(equal, `t${tier}`).toBeGreaterThan(SEEDS / 10);
      expect(twins, `t${tier} twins`).toBeGreaterThan(0);
      expect(equal - twins, `t${tier} non-twins`).toBeGreaterThanOrEqual(equal / 2);
    }
  });
});
