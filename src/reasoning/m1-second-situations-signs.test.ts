// M1 (R311): second situations for expr-choose-sign (single + two blanks).
// The other expression forms live in m1-second-situations-expr.test.ts (split, R319).
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import type { SkillTier } from '../learning/skill-tiers';
import { BOX_NOUNS, GROUP_NOUNS } from './div-rem-contexts';
import { items, rendersFully, storyKeys, withStories } from './m1-test-helpers';
import { renderPrompt } from './reasoning-strings';
import type { ReasoningItem, ReasoningStep } from './reasoning-types';

describe('M1 second situations: signs', () => {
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
          correct === '+' ? a + b : correct === '−' ? a - b : correct === '×' ? a * b : a / b;
        expect(v).toBe(c);
        rendersFully(item);
      }
    }
    // Tier 3: two blanks, story in blank order (R319).
    const keys3 = storyKeys('expr-choose-sign', 3);
    expect(keys3.has('chooseSignTwo')).toBe(true);
    const story3 = items('expr-choose-sign', 3, 2000).filter((i) =>
      i.story.key.startsWith('chooseSignTwoStory'),
    );
    expect(story3.length).toBeGreaterThan(0);
    // 16 two-blank story keys: one per blank order (left to right as written).
    // The group (×/:) computes first, so AddMul/AddDiv/SubMul/SubDiv are the
    // shapes where the second operation is the group — their stories tell the
    // first blank's event first (R319). Assert all 16 show up. (2000 draws:
    // DivDiv is rare — both divisions must divide evenly — about 4 in 2000,
    // so 300 draws miss it.)
    expect(new Set(story3.map((i) => i.story.key))).toEqual(
      new Set(
        [
          'AddAdd',
          'AddSub',
          'SubAdd',
          'SubSub',
          'MulAdd',
          'MulSub',
          'MulMul',
          'MulDiv',
          'DivAdd',
          'DivSub',
          'DivMul',
          'DivDiv',
          'AddMul',
          'AddDiv',
          'SubMul',
          'SubDiv',
        ].map((k) => `chooseSignTwoStory${k}`),
      ),
    );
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

  it('expr-choose-sign: every number in a story is a number of the expression (R319 B2)', () => {
    // The rendered story may only mention the expression's own numbers (plus
    // the intermediate r) — and a two-blank story must start with the first
    // operand, so its stash is the expression's stash, not a swapped role.
    const singles = [1, 2].flatMap((tier) =>
      items('expr-choose-sign', tier as SkillTier, 300).filter((i) =>
        i.story.key.startsWith('chooseSignStory'),
      ),
    );
    const doubles = items('expr-choose-sign', 3, 300).filter((i) =>
      i.story.key.startsWith('chooseSignTwoStory'),
    );
    expect(singles.length).toBeGreaterThan(50);
    expect(doubles.length).toBeGreaterThan(50);
    const check = (item: ReasoningItem, firstMustBeOperand: boolean): void => {
      // R319 B6: no live animal in a box — the story noun is a group noun.
      expect(GROUP_NOUNS).toContain(item.story.params?.item as string);
      setLanguage('vi');
      const text = renderPrompt(item.story);
      const shown = text.match(/\d+/g)?.map(Number) ?? [];
      const exprNums = String(item.story.params?.text).match(/\d+/g)?.map(Number) ?? [];
      const r = Number(item.story.params?.r);
      const allowed = new Set([...exprNums, ...(Number.isNaN(r) ? [] : [r])]);
      expect(shown.length).toBeGreaterThan(0);
      for (const n of shown) expect(allowed.has(n), `${text} — ${n}`).toBe(true);
      if (firstMustBeOperand) expect(shown[0]).toBe(exprNums[0]);
    };
    for (const item of singles.slice(0, 60)) check(item, false);
    for (const item of doubles.slice(0, 60)) check(item, true);
  });

  it('expr-choose-sign: tier-2 single +/− stories keep a child to at most 40 things (R321 NB3)', () => {
    // A grade-3 child does not own 88 erasers: a tier-2 story stash and result
    // are both at most 40 (the bare form keeps the full range).
    const stories = withStories('expr-choose-sign', 2, [
      'chooseSignStoryAdd',
      'chooseSignStorySub',
    ]);
    expect(stories.length).toBeGreaterThan(20);
    for (const item of stories.slice(0, 60)) {
      setLanguage('vi');
      const text = renderPrompt(item.story);
      const shown = text.match(/\d+/g)?.map(Number) ?? [];
      expect(shown.length).toBeGreaterThan(0);
      for (const n of shown) expect(n, text).toBeLessThanOrEqual(40);
    }
  });

  it('expr-choose-sign: tier-3 division stories belong to the child (R321 NB1)', () => {
    // AddDiv: the teacher shares, the child receives the share — the division
    // has an owner and a recipient. SubDiv: the child packs {x} of their {z}
    // items into boxes and gives one box away, so {x} never exceeds {z}.
    const drawn = items('expr-choose-sign', 3, 2000);
    const addDiv = drawn.filter((i) => i.story.key === 'chooseSignTwoStoryAddDiv');
    const subDiv = drawn.filter((i) => i.story.key === 'chooseSignTwoStorySubDiv');
    expect(addDiv.length).toBeGreaterThan(0);
    expect(subDiv.length).toBeGreaterThan(0);
    for (const item of addDiv.slice(0, 20)) {
      setLanguage('vi');
      expect(renderPrompt(item.story)).toContain('Cô giáo');
    }
    for (const item of subDiv.slice(0, 20)) {
      const x = Number(item.story.params?.x);
      const z = Number(item.story.params?.z);
      expect(x, `packed ${x} of ${z}`).toBeLessThanOrEqual(z);
      setLanguage('vi');
      expect(renderPrompt(item.story)).toContain('cho em một hộp');
    }
  });

  it('expr-choose-sign: tier-3 MulMul/DivMul totals count the child in the group (R321 NB2)', () => {
    // "Có {z} bạn, mỗi bạn cũng có {r}" reads as z OTHER friends, so the
    // true total was (z+1)×r; the group must include the child.
    const drawn = items('expr-choose-sign', 3, 2000);
    const both = drawn.filter((i) =>
      ['chooseSignTwoStoryMulMul', 'chooseSignTwoStoryDivMul'].includes(i.story.key),
    );
    expect(both.length).toBeGreaterThan(0);
    for (const item of both.slice(0, 20)) {
      setLanguage('vi');
      expect(renderPrompt(item.story)).toContain('kể cả');
    }
  });

  it('expr-choose-sign: box stories never pack flowers or books (R321)', () => {
    // The ×/: single stories and every two-blank story pack the noun into a
    // box at some point, so their noun comes from BOX_NOUNS.
    const boxSingles = withStories('expr-choose-sign', 2, [
      'chooseSignStoryMul',
      'chooseSignStoryDiv',
    ]);
    const doubles = items('expr-choose-sign', 3, 300).filter((i) =>
      i.story.key.startsWith('chooseSignTwoStory'),
    );
    expect(boxSingles.length).toBeGreaterThan(0);
    expect(doubles.length).toBeGreaterThan(0);
    for (const item of [...boxSingles.slice(0, 30), ...doubles.slice(0, 30)])
      expect(BOX_NOUNS).toContain(item.story.params?.item as string);
  });
});
