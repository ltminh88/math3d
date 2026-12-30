// The two later skills of stages 4 and 11, solved again from what the
// child sees, in both languages, with the hand-copied skill-to-stage table
// and the answer distribution over 2 000 questions of every tier.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { GRADE1_TERM_TEST_SLOTS, reviewStageOf } from '../../learning/term-test-grade1-slots';
import { planGrade1Run } from '../../levels/math1/math1-run-plan';
import { GRADE1_STAGES } from '../grade1-stages';
import { renderGrade1Prompt } from '../grade1-words';
import { greatestLeast } from './greatest-least';
import { twoSigns } from './two-signs';

// Hand-copied: greatest-least is taught in stage 4, two-signs in stage 11.
const REVIEW_STAGE: Readonly<Record<string, number>> = {
  'g1-greatest-least': 4,
  'g1-two-signs': 11,
};

const DRAWS = 2000;
const TIERS: readonly SkillTier[] = [1, 2, 3];
const apply = (a: number, sign: string, b: number): number => (sign === '+' ? a + b : a - b);

describe('the two new skills stand in their stages and term-test slots', () => {
  it('reviews in the hand-copied stage', () => {
    const all = Array.from({ length: 29 }, () => 1);
    for (const [id, stage] of Object.entries(REVIEW_STAGE)) {
      expect(GRADE1_STAGES.find((row) => row.skills.includes(id))?.stage, id).toBe(stage);
      expect(reviewStageOf(id, all), id).toBe(stage);
    }
  });

  it('greatest-least in slot 2, two-signs in slots 6 and 10', () => {
    expect(GRADE1_TERM_TEST_SLOTS[1]?.pool).toContain('g1-greatest-least');
    expect(GRADE1_TERM_TEST_SLOTS[5]?.pool).toContain('g1-two-signs');
    expect(GRADE1_TERM_TEST_SLOTS[9]?.pool).toContain('g1-two-signs');
  });
});

describe('two signs, solved from the question', () => {
  it('every step stays within 0-10 and the answer is the left-to-right value', () => {
    for (const tier of TIERS) {
      const rng = mulberry32(20261229 + tier);
      const answers = new Map<string, number>();
      let rare = 0;
      let comparisons = 0;
      for (let i = 0; i < DRAWS; i++) {
        const item = twoSigns(rng, tier);
        const p = item.story.params ?? {};
        const [a, b] = [Number(p.a), Number(p.b)];
        const middle = apply(a, String(p.first), b);
        expect(middle).toBeGreaterThanOrEqual(0);
        expect(middle).toBeLessThanOrEqual(10);
        if (tier === 1) expect(p.second).toBe(p.first);
        if (item.story.key === 'twoSignsCompare') expect(Number(p.d)).not.toBe(0);
        const hintText = (item.hints?.[0] ?? []).map((h) => renderGrade1Prompt(h)).join(' ');
        expect(hintText).toContain(`${a} ${String(p.first)} ${b}`);
        expect(hintText.length).toBeLessThanOrEqual(79 * 2);
        if (item.story.key === 'twoSignsMissing') expect(hintText).not.toContain('số cuối');
        if (tier === 2) expect(p.second).not.toBe(p.first);
        const step = item.steps[0];
        if (item.story.key === 'twoSignsCompare') {
          const value = apply(middle, String(p.second), Number(p.c));
          const d = Number(p.d);
          const sign = value > d ? 'more' : value < d ? 'less' : 'same';
          if (step?.kind !== 'choice') throw new Error('choice expected');
          expect(step.options.filter((o) => o.correct)).toHaveLength(1);
          expect(step.options.find((o) => o.correct)?.id).toBe(sign);
          comparisons++;
          answers.set(sign, (answers.get(sign) ?? 0) + 1);
        } else if (item.story.key === 'twoSignsMissing') {
          if (step?.kind !== 'number') throw new Error('number expected');
          expect(apply(middle, String(p.second), step.answer)).toBe(Number(p.d));
          answers.set(String(step.answer), (answers.get(String(step.answer)) ?? 0) + 1);
        } else {
          const value = apply(middle, String(p.second), Number(p.c));
          if (step?.kind !== 'number') throw new Error('number expected');
          expect(step.answer).toBe(value);
          answers.set(String(value), (answers.get(String(value)) ?? 0) + 1);
        }
        if (item.rare) rare++;
      }
      for (const [answer, count] of answers) {
        const share = count / DRAWS;
        if (['more', 'less', 'same'].includes(answer)) {
          const ofComparisons = count / comparisons;
          expect(ofComparisons, `tier ${tier} sign ${answer}`).toBeGreaterThanOrEqual(0.25);
          expect(ofComparisons, `tier ${tier} sign ${answer}`).toBeLessThanOrEqual(0.45);
        } else expect(share, `tier ${tier} answer ${answer}`).toBeLessThanOrEqual(0.25);
      }
      expect(rare / DRAWS, `tier ${tier} rare`).toBeLessThanOrEqual(1 / 8);
    }
  });
});

describe('greatest and least, solved from the choices', () => {
  it('one correct choice, both signs at tier 3, even positions', () => {
    for (const tier of TIERS) {
      const rng = mulberry32(20261230 + tier);
      const positions = [0, 0, 0, 0];
      const answers = new Map<string, number>();
      let winnerPlus = 0;
      let rare = 0;
      let sumQuestions = 0;
      for (let i = 0; i < DRAWS; i++) {
        const item = greatestLeast(rng, tier);
        const step = item.steps[0];
        if (step?.kind !== 'choice') throw new Error('choice expected');
        const correct = step.options.filter((o) => o.correct);
        expect(correct).toHaveLength(1);
        const at = step.options.findIndex((o) => o.correct);
        positions[at] = (positions[at] ?? 0) + 1;
        const greatest = item.story.key.includes('Greatest');
        if (item.rare) rare++;
        if (tier === 3) {
          sumQuestions++;
          const values = step.options.map((o) => {
            const q = o.label.params ?? {};
            return apply(Number(q.a), String(q.sign), Number(q.b));
          });
          const signs = step.options.map((o) => String(o.label.params?.sign));
          expect(signs).toContain('+');
          expect(signs).toContain('−');
          const extreme = greatest ? Math.max(...values) : Math.min(...values);
          expect(values.filter((v) => v === extreme)).toHaveLength(1);
          expect(values[at]).toBe(extreme);
          if (signs[at] === '+') winnerPlus++;
          answers.set(String(extreme), (answers.get(String(extreme)) ?? 0) + 1);
        } else {
          const values = step.options.map((o) => Number(o.label.params?.n));
          expect(new Set(values).size).toBe(values.length);
          expect(values[at]).toBe(greatest ? Math.max(...values) : Math.min(...values));
          if (tier === 2) {
            const sorted = [...values].sort((x, y) => x - y);
            expect(sorted.some((v, j) => j > 0 && v === (sorted[j - 1] as number) + 1)).toBe(true);
          }
          answers.set(String(values[at]), (answers.get(String(values[at])) ?? 0) + 1);
        }
      }
      const used = tier === 1 ? 3 : 4;
      for (let at = 0; at < used; at++) {
        const share = (positions[at] ?? 0) / DRAWS;
        expect(share, `tier ${tier} position ${at}`).toBeGreaterThanOrEqual(1 / used - 0.06);
        expect(share, `tier ${tier} position ${at}`).toBeLessThanOrEqual(1 / used + 0.06);
      }
      for (const [answer, count] of answers)
        expect(count / DRAWS, `tier ${tier} answer ${answer}`).toBeLessThanOrEqual(0.25);
      expect(rare / DRAWS, `tier ${tier} rare`).toBeLessThanOrEqual(1 / 8);
      if (tier === 3) {
        const share = winnerPlus / sumQuestions;
        expect(share).toBeGreaterThanOrEqual(0.4);
        expect(share).toBeLessThanOrEqual(0.6);
      }
    }
  });

  it('reads in both languages with no raw key left', () => {
    for (const language of ['vi', 'en'] as const) {
      setLanguage(language);
      for (const generate of [twoSigns, greatestLeast])
        for (const tier of TIERS) {
          const rng = mulberry32(7 + tier);
          for (let i = 0; i < 50; i++) {
            const item = generate(rng, tier);
            const story = renderGrade1Prompt(item.story);
            expect(story).not.toContain(item.story.key);
            expect(story.length).toBeLessThanOrEqual(45);
            const step = item.steps[0];
            if (step?.kind === 'choice')
              for (const option of step.options)
                expect(renderGrade1Prompt(option.label)).not.toContain(option.label.key);
            for (const hint of item.hints?.[0] ?? [])
              expect(renderGrade1Prompt(hint)).not.toContain(hint.key);
          }
        }
    }
    setLanguage('vi');
  });
});

describe('a whole run of stages 4 and 11', () => {
  const learning = (seed: number) => ({
    stats: () => ({}),
    sessionNo: 1,
    rng: mulberry32(seed),
    planSession: () => [],
    record: () => {},
    lastRun: { previous: [], record: () => {} },
  });

  it('each skill at least twice in eight, one zero sum in stage 11', () => {
    for (let seed = 1; seed <= 60; seed++) {
      for (const stage of [4, 11]) {
        const plan = planGrade1Run(learning(seed), 8, stage);
        const counts = new Map<string, number>();
        for (const { skillId } of plan) counts.set(skillId, (counts.get(skillId) ?? 0) + 1);
        for (const [id, count] of counts)
          expect(count, `stage ${stage} seed ${seed} ${id}`).toBeGreaterThanOrEqual(2);
        if (stage === 11) {
          const rare = plan.filter(({ item }) => (item as { rare?: boolean }).rare);
          expect(rare.length, `stage 11 seed ${seed}`).toBe(1);
        }
      }
    }
  });
});
