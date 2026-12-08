// A table fact steers away from the forms the
// previous run of the same lesson / daily showed (`avoid`). Order: a form
// never seen, then one the previous run did not show, then any.
import { describe, expect, it } from 'vitest';
import { newFactStat } from '../learning/leitner-box';
import { mulberry32 } from '../learning/seeded-rng';
import { buildDailyQuestion } from './daily-question';
import { buildQuizQuestion } from './learning-quiz-adapter';
import {
  eligibleTableForms,
  pickTableForm,
  type TableQuestionForm,
  tableFormFingerprint,
} from './table-question-forms';

const KEY = 'mul:3x4';
const fps = (key: string, forms: readonly TableQuestionForm[]): number[] =>
  forms.map((f) => tableFormFingerprint(key, f));
const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);

describe('pickTableForm with avoid', () => {
  it('every form seen: picks the one form the previous run did not show', () => {
    const all = eligibleTableForms('mul', 2, 3);
    const avoid = fps(
      KEY,
      all.filter((f) => f !== 'groups'),
    );
    for (const seed of SEEDS)
      expect(pickTableForm('mul', 2, 3, KEY, fps(KEY, all), mulberry32(seed), avoid)).toBe(
        'groups',
      );
  });

  it('a form never seen comes before one the previous run showed', () => {
    const seen = fps(KEY, ['direct', 'div-link']);
    const avoid = fps(KEY, ['find-factor-a']);
    const got = new Set(
      SEEDS.map((seed) => pickTableForm('mul', 2, 3, KEY, seen, mulberry32(seed), avoid)),
    );
    expect([...got].sort()).toEqual(['count-on', 'find-factor-b', 'groups', 'which-fact']);
  });

  it('when the previous run showed every form, any form may come back (never throws)', () => {
    const avoid = fps(KEY, ['direct', 'div-link', 'groups']);
    for (const seed of SEEDS)
      expect(['direct', 'div-link', 'groups']).toContain(
        pickTableForm('mul', 1, 3, KEY, avoid, mulberry32(seed), avoid),
      );
  });

  it('an empty avoid picks exactly what no avoid picks, from the same rng', () => {
    const seens: (readonly number[] | undefined)[] = [
      undefined,
      [],
      fps(KEY, ['direct']),
      fps(KEY, eligibleTableForms('mul', 2, 3)),
    ];
    for (const seen of seens)
      for (const box of [1, 2, 5])
        for (const seed of SEEDS) {
          const a = mulberry32(seed);
          const b = mulberry32(seed);
          expect(pickTableForm('mul', box, 3, KEY, seen, b, [])).toBe(
            pickTableForm('mul', box, 3, KEY, seen, a),
          );
          expect(b()).toBe(a());
        }
  });
});

describe('table questions with avoid', () => {
  it('a × fact with every form seen avoids the form the previous run showed', () => {
    const stat = { ...newFactStat(), box: 2, seen: fps(KEY, eligibleTableForms('mul', 2, 4)) };
    const avoid = fps(KEY, ['direct']);
    const forms = SEEDS.map(
      (seed) =>
        buildQuizQuestion(KEY, { mode: 'practice', table: 0, stat, avoid }, mulberry32(seed)).form,
    );
    expect(forms).not.toContain('direct');
  });

  it('a : fact with every form seen avoids the form the previous run showed', () => {
    const key = 'div:12/3';
    const stat = { ...newFactStat(), box: 2, seen: fps(key, eligibleTableForms('div', 2, 0)) };
    const forms = SEEDS.map(
      (seed) => buildDailyQuestion(key, stat, mulberry32(seed), fps(key, ['div-link'])).form,
    );
    expect(forms).not.toContain('div-link');
  });

  it('an empty avoid builds the very same daily question', () => {
    for (const key of ['mul:3x4', 'div:12/3'])
      for (const seed of SEEDS) {
        const stat = { ...newFactStat(), attempts: 2, box: 2, seen: fps(key, ['direct']) };
        expect(buildDailyQuestion(key, stat, mulberry32(seed), [])).toEqual(
          buildDailyQuestion(key, stat, mulberry32(seed)),
        );
      }
  });
});
