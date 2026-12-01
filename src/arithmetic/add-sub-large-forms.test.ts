// Large add/sub forms tests (Math plan Phase 1 + R209.2): the 4/5-digit skills
// show `calc` and `column` from T1; column items stay within the skill's
// columns; the same pair as calc vs column fingerprints differently.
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

describe('LARGE_FORMS', () => {
  it('lists calc and column (both T1+) for the four large skills', () => {
    for (const skill of SKILLS) {
      expect(LARGE_FORMS[skill]).toEqual([
        { form: 'calc', minTier: 1 },
        { form: 'column', minTier: 1 },
      ]);
    }
  });
});

describe('largeFormGenerator', () => {
  it('T1 draws both forms, 200 seeds, every skill (R209.2)', () => {
    for (const skill of SKILLS) {
      const gen = ADD_SUB_CALC_GENERATORS[skill];
      if (!gen) throw new Error(`no generator for ${skill}`);
      let column = 0;
      for (let seed = 0; seed < 200; seed++) {
        if (isColumn(gen(mulberry32(seed), 1) as PracticeItem)) column++;
      }
      expect(column).toBeGreaterThan(0);
      expect(column).toBeLessThan(200);
    }
  });

  it('T2/T3 draw both forms, 200 seeds, every skill', () => {
    for (const skill of SKILLS) {
      const gen = ADD_SUB_CALC_GENERATORS[skill];
      if (!gen) throw new Error(`no generator for ${skill}`);
      for (const tier of [2, 3] as const) {
        let column = 0;
        for (let seed = 0; seed < 200; seed++) {
          if (isColumn(gen(mulberry32(seed), tier) as PracticeItem)) column++;
        }
        expect(column).toBeGreaterThan(0);
        expect(column).toBeLessThan(200);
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
