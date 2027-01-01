// Table-fact explainers (Math plan Phase 8): each wrong option of the new skills
// names the mistake with the item's own numbers and points at the right thing —
// the rule of the shape shown, the row or column the child slipped to, adding
// instead of multiplying. No explanation states the answer.
import { describe, expect, it } from 'vitest';
import { arithmeticItemForSkill } from '../arithmetic/arithmetic-item-for-skill';
import type { DataTableScene } from '../data/data-scene-types';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ChoiceOption } from '../reasoning/reasoning-types';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

const explain = (item: PracticeItem, optionId: string) =>
  explainWrongAnswer({
    skillId: item.skillId,
    tier: item.tier,
    item,
    stepIndex: 0,
    answer: optionId,
    missNumber: 1,
  });

const wrongOptions = (item: PracticeItem): ChoiceOption[] => {
  const step = item.steps[0];
  return step?.kind === 'choice' ? step.options.filter((o) => !o.correct) : [];
};

const draw = (id: string, seed: number, tier: SkillTier): PracticeItem =>
  arithmeticItemForSkill(id, mulberry32(seed), tier);

const RULE_KEY: Record<string, string> = {
  'n×0': 'ruleTimesZero',
  '0×n': 'ruleZeroTimes',
  '0:n': 'ruleZeroDivided',
  'n×1': 'ruleTimesOne',
  '1×n': 'ruleOneTimes',
  'n:1': 'ruleDividedByOne',
};

describe('table-fact explainers', () => {
  it('rule-calc: every wrong pick gets the rule of the shape shown', () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 400; seed++) {
      const item = draw('mul-div-zero-one', seed, 1);
      const p = item.story.params ?? {};
      const a = Number(p.a);
      const b = Number(p.b);
      const shape = `${a <= 1 ? a : 'n'}${p.op}${b <= 1 ? b : 'n'}`;
      for (const o of wrongOptions(item)) {
        const got = explain(item, o.id);
        expect(got?.key, `${a} ${p.op} ${b} picked ${o.label.params?.n}`).toBe(RULE_KEY[shape]);
        seen.add(shape);
      }
    }
    expect([...seen].sort()).toEqual(Object.keys(RULE_KEY).sort());
  });

  it('rule texts read naturally and never state the result', () => {
    const item = draw('mul-div-zero-one', 3, 1);
    const p = item.story.params ?? {};
    const answer = p.op === '×' ? Number(p.a) * Number(p.b) : Number(p.a) / Number(p.b);
    for (const o of wrongOptions(item)) {
      const got = explain(item, o.id);
      const text = twa(got?.key as never, got?.params);
      expect(text).not.toMatch(new RegExp(`= ${answer}(?!\\d)`));
      expect(text).not.toContain('{');
    }
  });

  it('compare-two: a sign from the first numbers gets "work out each side"', () => {
    let hits = 0;
    for (let seed = 0; seed < 300; seed++) {
      const item = draw('table-facts-compare', seed, 1);
      for (const o of wrongOptions(item)) {
        const got = explain(item, o.id);
        if (o.misconception === 'compare-factors') {
          expect(got?.key).toBe('tableCompareFactors');
          hits++;
        } else expect(['bugCompareEstimate', 'slipEachTeam']).toContain(got?.key);
      }
    }
    expect(hits).toBeGreaterThan(30);
  });

  it('factor-pair: a pair that adds up to the target is called out with its own numbers', () => {
    let hits = 0;
    for (let seed = 0; seed < 600; seed++) {
      const item = draw('table-facts-compare', seed, 2);
      if (item.story.key !== 'factorPairStory') continue;
      for (const o of wrongOptions(item)) {
        const got = explain(item, o.id);
        if (o.misconception !== 'sum-not-product') {
          expect(got).toBeNull();
          continue;
        }
        hits++;
        expect(got).toEqual({
          key: 'factorPairSum',
          params: { a: o.label.params?.a, b: o.label.params?.b, p: item.story.params?.p },
        });
      }
    }
    expect(hits).toBeGreaterThan(20);
  });

  it('grid-read: a neighbour cell names the row or column to follow; an off-grid value gets the generic hint', () => {
    let rows = 0;
    let cols = 0;
    let generic = 0;
    for (let seed = 0; seed < 600; seed++) {
      const item = draw('table-facts-compare', seed, 3);
      if (item.story.key !== 'gridReadStory') continue;
      const scene = item.scene as DataTableScene;
      const hidden = scene.hiddenCell as { row: number; col: number };
      const r = Number(scene.rowLabels?.[hidden.row]?.slice(2));
      const c = Number(scene.headers[hidden.col]?.slice(2));
      for (const o of wrongOptions(item)) {
        const got = explain(item, o.id);
        const picked = Number(o.label.params?.n);
        if (o.misconception === 'grid-wrong-row') {
          expect([(r - 1) * c, (r + 1) * c]).toContain(picked);
          expect(got).toEqual({ key: 'gridWrongRow', params: { r } });
          rows++;
        } else if (o.misconception === 'grid-wrong-column') {
          expect([r * (c - 1), r * (c + 1)]).toContain(picked);
          expect(got).toEqual({ key: 'gridWrongColumn', params: { c } });
          cols++;
        } else {
          expect(o.misconception).toBe('near-miss');
          expect(scene.rows.flat()).not.toContain(picked);
          expect(got).toBeNull();
          generic++;
        }
      }
    }
    expect(rows).toBeGreaterThan(20);
    expect(cols).toBeGreaterThan(20);
    expect(generic).toBeGreaterThan(20);
  });
});
