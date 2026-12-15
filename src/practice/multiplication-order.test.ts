// A multiplication taken from an "each group has …" story reads amount taken ×
// times, the order the textbook uses: p in each of n bags is p × n, never n × p.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningItemForSkill } from '../reasoning/reasoning-item-for-skill';
import type { ReasoningItem } from '../reasoning/reasoning-types';
import type { WrongAnswerContext } from './wrong-answer-explanation';
import { explainUnknown } from './wrong-answer-unknown';

const item = (skill: string, tier: SkillTier, seed: number): ReasoningItem =>
  reasoningItemForSkill(skill, mulberry32(seed), tier) as ReasoningItem;
const num = (i: ReasoningItem, k: string) => Number(i.story.params?.[k]);

describe('multiplication order in word problems', () => {
  it('expr-from-story: askPart and pickExpr options read per-bag × bags', () => {
    let checked = 0;
    for (let seed = 0; seed < 500; seed++) {
      const t1 = item('expr-from-story', 1, seed);
      const [n, p] = [num(t1, 'n'), num(t1, 'p')];
      expect(t1.steps[0]?.prompt.params?.text).toBe(`${p} × ${n}`);
      const t2 = item('expr-from-story', 2, seed);
      const [n2, p2, e2] = [num(t2, 'n'), num(t2, 'p'), num(t2, 'e')];
      const step = t2.steps[0];
      const texts =
        step?.kind === 'choice' ? step.options.map((o) => String(o.label.params?.text ?? '')) : [];
      expect(texts.join(' ')).toContain(`${p2} × ${n2} − ${e2}`);
      expect(texts.join(' ')).toContain(`${p2} × ${n2} + ${e2}`);
      if (n !== p) checked++;
    }
    expect(checked).toBeGreaterThan(300);
  });

  it('unknown-add-sub-wp tier 3: askPart reads per-bag × bags', () => {
    let checked = 0;
    for (let seed = 0; seed < 500; seed++) {
      const i = item('unknown-add-sub-wp', 3, seed);
      if (!['unknownWpSubPack', 'unknownWpSubBags'].includes(i.story.key)) continue;
      expect(i.steps[0]?.prompt.params?.text).toBe(`${num(i, 'c')} × ${num(i, 'b')}`);
      checked++;
    }
    expect(checked).toBe(500);
  });

  it('expr-choose-sign story: the box group reads per-box ? boxes', () => {
    let single = 0;
    let two = 0;
    for (let seed = 0; seed < 2000; seed++) {
      for (const tier of [1, 2] as SkillTier[]) {
        const i = item('expr-choose-sign', tier, seed);
        if (i.story.key !== 'chooseSignStoryMul') continue;
        expect(String(i.story.params?.text)).toBe(
          `${num(i, 'b')} ? ${num(i, 'a')} = ${num(i, 'c')}`,
        );
        single++;
      }
      const i = item('expr-choose-sign', 3, seed);
      const key = i.story.key;
      const mulGroup = /chooseSignTwoStory(Mul|AddMul|SubMul)/.test(key);
      if (!mulGroup) continue;
      const [x, y, z] = [num(i, 'x'), num(i, 'y'), num(i, 'z')];
      const rightFirst = key.endsWith('AddMul') || key.endsWith('SubMul');
      const shown = rightFirst ? [z, y, x] : [y, x, z];
      expect(String(i.story.params?.text)).toBe(
        `${shown[0]} ? ${shown[1]} ? ${shown[2]} = ${num(i, 'target')}`,
      );
      two++;
    }
    expect(single).toBeGreaterThan(200);
    expect(two).toBeGreaterThan(200);
  });

  it('wrong-answer feedback for the word problems reads per-group × groups', () => {
    const ctx = (
      skillId: string,
      story: ReasoningItem['story'],
      stepKey: string,
      wrongNumber: number,
    ): WrongAnswerContext =>
      ({
        skillId,
        tier: 3,
        item: { story } as ReasoningItem,
        step: { prompt: { key: stepKey } },
        stepIndex: 0,
        wrongNumber,
      }) as unknown as WrongAnswerContext;
    const sub = { key: 'unknownWpSubBags', params: { a: 2, b: 4, c: 3 } };
    expect(explainUnknown(ctx('unknown-add-sub-wp', sub, 'askPart', 7))?.key).toBe(
      'unknownPartAddInsteadWp',
    );
    expect(explainUnknown(ctx('unknown-add-sub-wp', sub, 'askUnknown', 12))?.key).toBe(
      'unknownForgotStepWp',
    );
    const share = { key: 'unknownWpDivShare', params: { n: 3, q: 4 } };
    expect(explainUnknown(ctx('unknown-mul-div-wp', share, 'askUnknown', 1))?.key).toBe(
      'unknownWrongInverseDivShareSubWp',
    );
    expect(explainUnknown(ctx('unknown-mul-div-wp', share, 'askUnknown', 4))?.key).toBe(
      'unknownGivenNumberDivShareWp',
    );
  });
});
