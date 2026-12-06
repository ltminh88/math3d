// M1 (R311): second situations for the 9 reasoning forms. Test-first: each new
// story key must appear at every tier, with correct answers, distinct wrong options
// and realistic numbers. The VARIETY_TODO removal lives in M0 (not on main yet),
// so these tests are the red step for this PR.
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningItemForSkill } from './reasoning-item-for-skill';
import { renderPrompt } from './reasoning-strings';
import { evalExpr, statementTruth } from './reasoning-test-oracles';
import type { ReasoningItem, ReasoningStep } from './reasoning-types';

const TIERS: SkillTier[] = [1, 2, 3];
const DRAWS = 300;

function items(skillId: string, tier: SkillTier, n = DRAWS): ReasoningItem[] {
  const out: ReasoningItem[] = [];
  for (let seed = 0; seed < n; seed++)
    out.push(reasoningItemForSkill(skillId, mulberry32(seed), tier));
  return out;
}

function storyKeys(skillId: string, tier: SkillTier): Set<string> {
  return new Set(items(skillId, tier).map((i) => i.story.key));
}

function withStory(skillId: string, tier: SkillTier, key: string): ReasoningItem[] {
  return items(skillId, tier).filter((i) => i.story.key === key);
}

function withStories(skillId: string, tier: SkillTier, keys: readonly string[]): ReasoningItem[] {
  return items(skillId, tier).filter((i) => keys.includes(i.story.key));
}

function termsOf(item: ReasoningItem): number[] {
  const answers = item.steps.map((s) => (s.kind === 'number' ? s.answer : NaN));
  let k = 0;
  return String(item.story.params?.terms)
    .split(', ')
    .map((t) => (t === '?' ? (answers[k++] as number) : Number(t)));
}

function rendersFully(item: ReasoningItem): void {
  for (const lang of ['vi', 'en'] as const) {
    setLanguage(lang);
    const prompts = [item.story];
    for (const s of item.steps) {
      prompts.push(s.prompt);
      if (s.kind === 'choice' || s.kind === 'multi')
        prompts.push(...s.options.map((o) => o.label));
      if (s.kind === 'verdict')
        prompts.push(s.statement, ...(s.fix ? [s.fix.prompt] : []));
    }
    for (const p of prompts) {
      const text = renderPrompt(p);
      expect(text, `${lang} ${p.key}`).not.toMatch(/[{}]|^reasoning\.|\bi:[a-z]/);
      expect(text.length).toBeGreaterThan(0);
    }
  }
  setLanguage('vi');
}

describe('M1 second situations', () => {
  it('div-rem-floor: three contexts at every tier', () => {
    for (const tier of TIERS) {
      const keys = storyKeys('div-rem-floor', tier);
      expect(keys.has('divRemFloor')).toBe(true);
      expect(keys.has('divRemFloorGroups')).toBe(true);
      expect(keys.has('divRemFloorRope')).toBe(true);
    }
    // Groups: same numbers, box-free prompts.
    for (const tier of [1, 3] as SkillTier[]) {
      const found = withStory('div-rem-floor', tier, 'divRemFloorGroups');
      expect(found.length).toBeGreaterThan(0);
      for (const item of found.slice(0, 20)) {
        const [q, r] = item.steps.map((s) => (s.kind === 'number' ? s.answer : -1));
        const total = Number(item.story.params?.total);
        const per = Number(item.story.params?.per);
        expect(item.steps[0]?.prompt.key).toBe('askGroups');
        expect(q).toBe(Math.floor(total / per));
        expect(r).toBe(total - q * per);
        expect(r).toBeGreaterThan(0);
        expect(r).toBeLessThan(per);
      }
    }
    // Rope: lengths in cm, same q/r maths.
    for (const tier of [1, 3] as SkillTier[]) {
      const found = withStory('div-rem-floor', tier, 'divRemFloorRope');
      expect(found.length).toBeGreaterThan(0);
      for (const item of found.slice(0, 20)) {
        expect(item.steps[0]?.prompt.key).toBe('askPieces');
        const total = Number(item.story.params?.total);
        const per = Number(item.story.params?.per);
        expect(total).toBeLessThanOrEqual(100);
        expect(per).toBeGreaterThanOrEqual(2);
        expect(per).toBeLessThanOrEqual(9);
      }
    }
    // Tier 2 choice: the correct option carries exactly {q, r}.
    for (const item of withStory('div-rem-floor', 2, 'divRemFloorGroups').slice(0, 10)) {
      const step = item.steps[0] as ReasoningStep;
      if (step.kind !== 'choice') throw new Error('div-rem-floor t2 needs a choice step');
      const correct = step.options.find((o) => o.correct);
      expect(correct?.label.key).toBe('qrGroups');
      expect(correct?.label.params).toEqual({
        q: Math.floor(Number(item.story.params?.total) / Number(item.story.params?.per)),
        r:
          Number(item.story.params?.total) %
          Number(item.story.params?.per),
      });
    }
    for (const item of withStory('div-rem-floor', 2, 'divRemFloorRope').slice(0, 10)) {
      const step = item.steps[0] as ReasoningStep;
      if (step.kind !== 'choice') throw new Error('div-rem-floor t2 needs a choice step');
      const correct = step.options.find((o) => o.correct);
      expect(correct?.label.key).toBe('qrRope');
      expect(correct?.label.params).toEqual({
        q: Math.floor(Number(item.story.params?.total) / Number(item.story.params?.per)),
        r:
          Number(item.story.params?.total) %
          Number(item.story.params?.per),
      });
    }
  });

  it('pattern-add: a story form at every tier, first term at least 1', () => {
    for (const tier of TIERS) {
      const keys = storyKeys('pattern-add', tier);
      expect(keys.has('patternNext')).toBe(true);
      expect(keys.has('patternAddStory')).toBe(true);
      for (const item of withStory('pattern-add', tier, 'patternAddStory').slice(0, 30)) {
        const terms = termsOf(item);
        const d = terms[1] as number - (terms[0] as number);
        expect(d).toBeGreaterThan(0);
        expect(terms[0]).toBeGreaterThanOrEqual(1);
        expect(Number(item.story.params?.d)).toBe(d);
        rendersFully(item);
      }
    }
  });

  it('pattern-sub: a story form at every tier, last term at least 0', () => {
    for (const tier of TIERS) {
      const keys = storyKeys('pattern-sub', tier);
      expect(keys.has('patternNext')).toBe(true);
      expect(keys.has('patternSubStory')).toBe(true);
      for (const item of withStory('pattern-sub', tier, 'patternSubStory').slice(0, 30)) {
        const terms = termsOf(item);
        const d = (terms[0] as number) - (terms[1] as number);
        expect(d).toBeGreaterThan(0);
        expect(terms[terms.length - 1]).toBeGreaterThanOrEqual(0);
        expect(Number(item.story.params?.start)).toBe(terms[0]);
        rendersFully(item);
      }
    }
  });

  it('pattern-skip-count: up and down story forms at every tier', () => {
    for (const tier of TIERS) {
      const keys = storyKeys('pattern-skip-count', tier);
      expect(keys.has('patternNext')).toBe(true);
      expect(keys.has('patternSkipStoryUp')).toBe(true);
      expect(keys.has('patternSkipStoryDown')).toBe(true);
      for (const item of withStory('pattern-skip-count', tier, 'patternSkipStoryUp').slice(0, 30)) {
        const terms = termsOf(item);
        const d = Number(item.story.params?.d);
        expect(terms.every((t) => t % d === 0)).toBe(true);
        expect(terms[1]).toBeGreaterThan(terms[0] as number);
        rendersFully(item);
      }
      for (const item of withStory('pattern-skip-count', tier, 'patternSkipStoryDown').slice(0, 30)) {
        const terms = termsOf(item);
        const d = Number(item.story.params?.d);
        expect(terms.every((t) => t % d === 0)).toBe(true);
        expect(terms[1]).toBeLessThan(terms[0] as number);
        expect(Number(item.story.params?.start)).toBe(terms[0]);
        rendersFully(item);
      }
    }
  });

  it('expr-order: a check form at tier 1 (verdict on a claimed value)', () => {
    const keys = storyKeys('expr-order', 1);
    expect(keys.has('exprValue')).toBe(true);
    expect(keys.has('exprCheck')).toBe(true);
    for (const item of withStory('expr-order', 1, 'exprCheck').slice(0, 30)) {
      const step = item.steps[0] as ReasoningStep;
      if (step.kind !== 'verdict') throw new Error('exprCheck needs a verdict step');
      const text = String(item.story.params?.text);
      const claimed = Number(item.story.params?.claimed);
      const value = evalExpr(text);
      expect(step.statement.key).toBe('stmtEq');
      expect(step.statement.params?.text).toBe(text);
      expect(Number(step.statement.params?.value)).toBe(claimed);
      expect(step.answer).toBe(claimed === value);
      expect(step.fix !== undefined).toBe(claimed !== value);
      if (step.fix) expect(step.fix.answer).toBe(value);
      expect(claimed).toBeGreaterThanOrEqual(0);
      expect(claimed).toBeLessThanOrEqual(100);
      rendersFully(item);
    }
  });

  it('expr-brackets: a story-pick form at tier 1, one key per bracket shape', () => {
    const keys = storyKeys('expr-brackets', 1);
    expect(keys.has('exprValue')).toBe(true);
    for (const key of [
      'exprBracketsStoryMul',
      'exprBracketsStoryDiv',
      'exprBracketsStorySub',
      'exprBracketsStoryMulSub',
    ] as const)
      expect(keys.has(key)).toBe(true);
    const found = withStories('expr-brackets', 1, [
      'exprBracketsStoryMul',
      'exprBracketsStoryDiv',
      'exprBracketsStorySub',
      'exprBracketsStoryMulSub',
    ]);
    expect(found.length).toBeGreaterThan(0);
    for (const item of found.slice(0, 40)) {
      const text = String(item.story.params?.text);
      expect(text).toContain('(');
      const first = item.steps[0] as ReasoningStep;
      if (first.kind !== 'choice') throw new Error('brackets story needs a pick step');
      expect(first.prompt.key).toBe('pickExpr');
      expect(first.options.find((o) => o.correct)?.label.params?.text).toBe(text);
      const last = item.steps[item.steps.length - 1] as ReasoningStep;
      if (last.kind !== 'number') throw new Error('brackets story needs a value step');
      expect(last.answer).toBe(evalExpr(text));
      rendersFully(item);
    }
  });

  it('choose-all-correct: worded statements at every tier', () => {
    const worded = ['stmtRemWords', 'stmtTimesWords', 'stmtMoreWords', 'stmtEqWords'] as const;
    for (const tier of TIERS) {
      const keys = storyKeys('choose-all-correct', tier);
      expect(keys.has('chooseAll')).toBe(true);
      expect(keys.has('chooseAllWords')).toBe(true);
      for (const item of withStory('choose-all-correct', tier, 'chooseAllWords').slice(0, 30)) {
        const step = item.steps[0] as ReasoningStep;
        if (step.kind !== 'multi') throw new Error('choose-all needs a multi step');
        expect(step.options).toHaveLength(4);
        for (const o of step.options) {
          expect(worded).toContain(o.label.key);
          expect(statementTruth(o.label)).toBe(o.correct);
        }
        rendersFully(item);
      }
    }
  });

  it('tf-explain: worded statements at every tier', () => {
    const worded = ['stmtRemWords', 'stmtTimesWords', 'stmtMoreWords', 'stmtEqWords'] as const;
    const want: Record<string, (s: Record<string, unknown>) => number> = {
      stmtRemWords: (s) => Number(s.total) % Number(s.per),
      stmtEqWords: (s) => evalExpr(String(s.text)),
      stmtTimesWords: (s) => Number(s.big) / Number(s.small),
      stmtMoreWords: (s) => Number(s.big) - Number(s.small),
    };
    for (const tier of TIERS) {
      const keys = storyKeys('tf-explain', tier);
      expect(keys.has('tfExplain')).toBe(true);
      expect(keys.has('tfExplainWords')).toBe(true);
      for (const item of withStory('tf-explain', tier, 'tfExplainWords').slice(0, 30)) {
        const step = item.steps[0] as ReasoningStep;
        if (step.kind !== 'verdict') throw new Error('tf-explain needs a verdict step');
        expect(worded).toContain(step.statement.key);
        expect(statementTruth(step.statement)).toBe(step.answer);
        expect(step.fix !== undefined).toBe(!step.answer);
        if (step.fix)
          expect(step.fix.answer).toBe(
            (want[step.statement.key] as (s: Record<string, unknown>) => number)(
              step.statement.params ?? {},
            ),
          );
        rendersFully(item);
      }
    }
  });

  it('expr-choose-sign: a story form at every tier', () => {
    for (const tier of [1, 2] as SkillTier[]) {
      const keys = storyKeys('expr-choose-sign', tier);
      expect(keys.has('chooseSign')).toBe(true);
      for (const key of [
        'chooseSignStoryAdd',
        'chooseSignStorySub',
        'chooseSignStoryMul',
        'chooseSignStoryDiv',
      ] as const)
        expect(keys.has(key)).toBe(true);
    }
    const storyKeys12 = [
      'chooseSignStoryAdd',
      'chooseSignStorySub',
      'chooseSignStoryMul',
      'chooseSignStoryDiv',
    ] as const;
    for (const tier of [1, 2] as SkillTier[]) {
      for (const item of withStories('expr-choose-sign', tier, storyKeys12).slice(0, 40)) {
        const m = /^(\d+) \? (\d+) = (\d+)$/.exec(String(item.story.params?.text));
        expect(m, 'story text carries the expression').not.toBeNull();
        const [a, b, c] = [Number(m?.[1]), Number(m?.[2]), Number(m?.[3])];
        const step = item.steps[0] as ReasoningStep;
        if (step.kind !== 'choice') throw new Error('choose-sign needs a choice step');
        const correct = step.options.find((o) => o.correct)?.label.params?.text as string;
        const v =
          correct === '+'
            ? a + b
            : correct === '−'
              ? a - b
              : correct === '×'
                ? a * b
                : a / b;
        expect(v).toBe(c);
        rendersFully(item);
      }
    }
    // Tier 3: two blanks, story in evaluation order.
    const keys3 = storyKeys('expr-choose-sign', 3);
    expect(keys3.has('chooseSignTwo')).toBe(true);
    const story3 = items('expr-choose-sign', 3).filter((i) =>
      i.story.key.startsWith('chooseSignTwoStory'),
    );
    expect(story3.length).toBeGreaterThan(0);
    for (const item of story3.slice(0, 40)) {
      const m = /^(\d+) \? (\d+) \? (\d+) = (\d+)$/.exec(String(item.story.params?.text));
      expect(m, 'story text carries the two-blank expression').not.toBeNull();
      const [a, b, c, target] = [Number(m?.[1]), Number(m?.[2]), Number(m?.[3]), Number(m?.[4])];
      const signs = item.steps.map((s) => {
        if (s.kind !== 'choice') throw new Error('choose-sign t3 needs choice steps');
        return s.options.find((o) => o.correct)?.label.params?.text as string;
      });
      const apply = (x: number, op: string, y: number): number =>
        op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y;
      const isProduct = (op: string): boolean => op === '×' || op === ':';
      const value =
        isProduct(signs[1] as string) && !isProduct(signs[0] as string)
          ? apply(a, signs[0] as string, apply(b, signs[1] as string, c))
          : apply(apply(a, signs[0] as string, b), signs[1] as string, c);
      expect(value).toBe(target);
      rendersFully(item);
    }
  });
});
