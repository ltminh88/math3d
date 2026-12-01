// Large add/sub forms tests (Math plan Phase 1 + R209.2 + Phase 2 + Phase 3): the
// 4/5-digit skills show `calc` and `column` from T1; column items stay
// within the skill's columns; the same pair as calc vs column fingerprints
// differently; Phase 2 adds mental-round (T1+), compare-results and
// pick-extreme (T2+), three-sum (T2 4-digit, T3 5-digit); Phase 3 adds
// find-unknown and missing-digit-column (T2+), filter-threshold (T3) and
// bracket-expr (T3, 5-digit only) — all ten forms fingerprint-distinct.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { itemFingerprint } from '../practice/item-fingerprint';
import type { PracticeItem } from '../practice/practice-scene';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { ADD_SUB_CALC_GENERATORS } from './add-sub-calc-generators';
import { columnsOf } from './add-sub-column-steps';
import { LARGE_FORMS, largeColumnItem, largeFormGenerator } from './add-sub-large-forms';
import { arithmeticItem, numberStep, ref } from './arithmetic-distractors';
import { RANGE_10000 } from './arithmetic-ranges';

const SKILLS = ['add-4digit', 'sub-4digit', 'add-5digit', 'sub-5digit'] as const;

const storyKey = (item: PracticeItem): string => item.story.key;

const isColumn = (item: PracticeItem): boolean => storyKey(item) === 'columnCalc';

const countForms = (
  skill: (typeof SKILLS)[number],
  tier: 1 | 2 | 3,
  seeds = 200,
): Record<string, number> => {
  const gen = ADD_SUB_CALC_GENERATORS[skill];
  if (!gen) throw new Error(`no generator for ${skill}`);
  const counts: Record<string, number> = {};
  for (let seed = 0; seed < seeds; seed++) {
    const key = storyKey(gen(mulberry32(seed), tier) as PracticeItem);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
};

describe('LARGE_FORMS', () => {
  it('lists the weighted forms for the four large skills (Phase 2 + R235 + Phase 3)', () => {
    for (const skill of SKILLS) {
      const threeSumTier = skill.endsWith('5digit') ? 3 : 2;
      const fiveDigit = skill.endsWith('5digit');
      // Table weight (R235): calc ×3, column ×2 — pickForm draws uniformly
      // among eligible entries, so repeats ARE the weight.
      expect(LARGE_FORMS[skill]).toEqual([
        { form: 'calc', minTier: 1 },
        { form: 'calc', minTier: 1 },
        { form: 'calc', minTier: 1 },
        // R244: calc stays ≥ 1/3 at every tier — +2 rows at T2, +1 at T3.
        { form: 'calc', minTier: 2 },
        { form: 'calc', minTier: 2 },
        { form: 'calc', minTier: 3 },
        { form: 'column', minTier: 1 },
        { form: 'column', minTier: 1 },
        { form: 'mental-round', minTier: 1 },
        { form: 'compare-results', minTier: 2 },
        { form: 'pick-extreme', minTier: 2 },
        { form: 'three-sum', minTier: threeSumTier },
        { form: 'find-unknown', minTier: 2 },
        { form: 'missing-digit-column', minTier: 2 },
        { form: 'filter-threshold', minTier: 3 },
        ...(fiveDigit ? [{ form: 'bracket-expr', minTier: 3 }] : []),
      ]);
    }
  });

  it('calc rows are 3/6 (T1), 5/13 + 5/12 (T2), 6/15 + 6/16 (T3) — calc ≥ 1/3 every tier (R235 + R239 + Phase 3 + R244)', () => {
    // Deterministic row counts, not statistics (R239): pickForm draws
    // uniformly among eligible rows, so the share IS the row count.
    const expectedCalc: Record<string, Record<1 | 2 | 3, [number, number]>> = {
      'add-4digit': { 1: [3, 6], 2: [5, 13], 3: [6, 15] },
      'sub-4digit': { 1: [3, 6], 2: [5, 13], 3: [6, 15] },
      'add-5digit': { 1: [3, 6], 2: [5, 12], 3: [6, 16] },
      'sub-5digit': { 1: [3, 6], 2: [5, 12], 3: [6, 16] },
    };
    for (const skill of SKILLS) {
      for (const tier of [1, 2, 3] as const) {
        const rows = LARGE_FORMS[skill]?.filter((r) => r.minTier <= tier) ?? [];
        const calc = rows.filter((r) => r.form === 'calc').length;
        const [num, den] = expectedCalc[skill]?.[tier] ?? [0, 1];
        expect(calc * den).toBe(num * rows.length);
        // The Phase 2 criterion (R244): calc is at least a third of the
        // eligible rows at every tier.
        expect(calc * 3).toBeGreaterThanOrEqual(rows.length);
        // Column is 2/6 at T1 for every skill (R209.2: weak children meet it).
        if (tier === 1) {
          const column = rows.filter((r) => r.form === 'column').length;
          expect(column * 3).toBe(rows.length);
        }
      }
    }
  });
});

describe('largeFormGenerator', () => {
  it('T1 draws all three T1 forms, 200 seeds, every skill (R209.2 + Phase 2)', () => {
    for (const skill of SKILLS) {
      const calcKey = skill.startsWith('add') ? 'addCalc' : 'subCalc';
      const counts = countForms(skill, 1);
      const at = (k: string): number => counts[k] ?? 0;
      expect(at(calcKey)).toBeGreaterThan(0);
      expect(at('columnCalc')).toBeGreaterThan(0);
      expect(at('mentalRoundCalc')).toBeGreaterThan(0);
      // No T2+ form leaks into T1.
      expect(Object.keys(counts)).toHaveLength(3);
    }
  });

  it('T2/T3 draw every eligible form, 200 seeds, every skill', () => {
    for (const skill of SKILLS) {
      const calcKey = skill.startsWith('add') ? 'addCalc' : 'subCalc';
      const fiveDigit = skill.endsWith('5digit');
      for (const tier of [2, 3] as const) {
        const counts = countForms(skill, tier);
        const at = (k: string): number => counts[k] ?? 0;
        const threeSum = fiveDigit ? tier === 3 : true;
        expect(at(calcKey)).toBeGreaterThan(0);
        expect(at('columnCalc')).toBeGreaterThan(0);
        expect(at('mentalRoundCalc')).toBeGreaterThan(0);
        expect(at('compareResults')).toBeGreaterThan(0);
        if (tier === 2) expect(at('wpCompareLarge')).toBeGreaterThan(0);
        if (tier === 3) expect(at('pickExtreme4')).toBeGreaterThan(0);
        if (threeSum) expect(at('threeSumCalc')).toBeGreaterThan(0);
        else expect(at('threeSumCalc')).toBe(0);
        // Phase 3 forms: find-unknown + missing-digit-column from T2,
        // filter-threshold from T3, bracket-expr T3 + 5-digit only.
        expect(at('unknownEq') + at('unknownEqFind')).toBeGreaterThan(0);
        expect(at('missingDigitColumn')).toBeGreaterThan(0);
        if (tier === 3) {
          expect(at('filterThresholdStory')).toBeGreaterThan(0);
          const bracket = at('bracketExprSub') + at('bracketExprAdd');
          if (fiveDigit) expect(bracket).toBeGreaterThan(0);
          else expect(bracket).toBe(0);
        } else {
          expect(at('filterThresholdStory')).toBe(0);
          expect(at('bracketExprSub') + at('bracketExprAdd')).toBe(0);
        }
      }
    }
  });

  it('column items stay within the skill columns and their digits match columnsOf', () => {
    for (const skill of SKILLS) {
      const gen = ADD_SUB_CALC_GENERATORS[skill];
      if (!gen) throw new Error(`no generator for ${skill}`);
      const maxCols = skill.endsWith('5digit') ? 5 : 4;
      for (const tier of [1, 2, 3] as const) {
        for (let seed = 0; seed < 200; seed++) {
          const item = gen(mulberry32(seed), tier) as PracticeItem;
          if (!isColumn(item)) continue;
          const scene = item.scene as unknown as {
            top: number;
            bottom: number;
            op: '+' | '−';
          };
          const cols = columnsOf(scene.top, scene.bottom, scene.op);
          expect(cols.length).toBeLessThanOrEqual(maxCols);
          const digits = item.steps
            .filter((s): s is ReasoningStep & { kind: 'number' } => s.kind === 'number')
            .map((s) => s.answer);
          expect(digits).toEqual(cols.map((c) => c.digit));
        }
      }
    }
  });

  it('a column item carries the column scene, a calc item carries none', () => {
    const column = largeColumnItem('add-5digit', 45678, 37890, '+', 2);
    expect(column.story.key).toBe('columnCalc');
    const scene = column.scene as unknown as Record<string, unknown>;
    expect(scene?.kind).toBe('column-calc');
    expect(scene?.top).toBe(45678);
    expect(scene?.bottom).toBe(37890);
    expect(scene?.filled).toEqual([]);
    expect(scene?.carries).toEqual([]);
    expect(scene?.focusCol).toBe(0);
    const calc = ADD_SUB_CALC_GENERATORS['add-5digit'];
    if (!calc) throw new Error('no generator for add-5digit');
    expect((calc(mulberry32(0), 1) as PracticeItem).scene).toBeUndefined();
  });
});

describe('fingerprint (M5)', () => {
  it('the same pair as calc vs column fingerprints differently', () => {
    const a = 45678;
    const b = 37890;
    const calc = arithmeticItem('add-5digit', 2, ref('addCalc', { a, b }), [
      numberStep(ref('askSum'), a + b),
    ]);
    const column = largeColumnItem('add-5digit', a, b, '+', 2);
    expect(itemFingerprint(calc)).not.toBe(itemFingerprint(column));
    expect(itemFingerprint(largeColumnItem('add-5digit', a, b, '+', 2))).toBe(
      itemFingerprint(column),
    );
  });

  it('all ten forms of add-5digit fingerprint differently (M5, Phase 3)', () => {
    // One item per form at T3 over many seeds; every form appears and no
    // two forms share a fingerprint. Ten forms, twelve story keys: the
    // unknown reuses the two B3 wordings, the bracket form has two keys.
    const seen = new Map<string, number>();
    for (let seed = 0; seed < 500; seed++) {
      const gen = ADD_SUB_CALC_GENERATORS['add-5digit'];
      if (!gen) throw new Error('no generator for add-5digit');
      const item = gen(mulberry32(seed), 3) as PracticeItem;
      const key = storyKey(item);
      if (!seen.has(key)) seen.set(key, itemFingerprint(item));
    }
    const keys = [...seen.keys()].sort();
    expect(keys).toEqual(
      [
        'addCalc',
        'bracketExprAdd',
        'bracketExprSub',
        'columnCalc',
        'compareResults',
        'filterThresholdStory',
        'mentalRoundCalc',
        'missingDigitColumn',
        'pickExtreme4',
        'threeSumCalc',
        'unknownEq',
        'unknownEqFind',
      ].sort(),
    );
    expect(new Set(seen.values()).size).toBe(seen.size);
  });

  it('largeFormGenerator delegates form 0 to the legacy calc generator', () => {
    // The wired generator with a stub calc: at T1 the item is the stub's item.
    const stub = (() =>
      arithmeticItem('add-4digit', 1, ref('addCalc', { a: 1, b: 2 }), [
        numberStep(ref('askSum'), 3),
      ])) as unknown as import('../reasoning/reasoning-types').ReasoningGenerator;
    const gen = largeFormGenerator('add-4digit', RANGE_10000, 'add', stub);
    const item = gen(mulberry32(0), 1) as PracticeItem;
    expect(item.story.key).toBe('addCalc');
    expect(itemFingerprint(item)).toBe(itemFingerprint(stub(mulberry32(0), 1) as PracticeItem));
  });
});
