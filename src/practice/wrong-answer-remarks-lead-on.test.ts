// A remark after a wrong answer must hold for the answer just given: it may not send a child who is
// one too high even higher, nor speak of a row in a table that has only one.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { itemForSkill } from './item-for-skill';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

afterEach(() => setLanguage('vi'));

const SEEDS = Array.from({ length: 80 }, (_, i) => i + 1);
const LANGS = ['vi', 'en'] as const;

interface Asked {
  item: PracticeItem;
  step: ReasoningStep;
  at: number;
}

function asked(skillId: string): Asked[] {
  return ([1, 2, 3] as const).flatMap((tier) =>
    SEEDS.flatMap((seed) => {
      const item = itemForSkill(skillId, mulberry32(seed), tier) as PracticeItem;
      return playableSteps(item).map((step, at) => ({ item, step, at }));
    }),
  );
}

/** What the game says in both languages, for one wrong answer. */
function remarks({ item, at }: Asked, answer: number | string): string[] {
  const said = explainWrongAnswer({
    skillId: item.skillId,
    tier: item.tier,
    item,
    stepIndex: at,
    answer,
    missNumber: 1,
  });
  if (said === null) return [];
  return LANGS.map((lang) => {
    setLanguage(lang);
    return twa(said.key as never, said.params);
  });
}

describe('remarks after a wrong answer lead on from the answer given', () => {
  it('cars for all the children: one car too many is never told to add another', () => {
    let checked = 0;
    for (const one of asked('div-rem-ceil')) {
      if (one.step.kind !== 'number' || one.step.prompt.key === 'askFull') continue;
      for (const over of [1, 2, 3]) {
        for (const text of remarks(one, one.step.answer + over)) {
          expect(text).not.toMatch(/thêm (một|1) xe|one more car/);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(100);
  });

  it('a quotient one too high: multiply back and compare, whatever way the child came to it', () => {
    let checked = 0;
    for (const skill of ['div-2d-1d-remainder', 'div-3d-1d-remainder'])
      for (const one of asked(skill)) {
        if (one.step.kind !== 'number') continue;
        const said = explainWrongAnswer({
          skillId: skill,
          tier: one.item.tier,
          item: one.item,
          stepIndex: one.at,
          answer: one.step.answer + 1,
          missNumber: 1,
        });
        if (said?.key !== 'remQuotientOneMore') continue;
        const { a, b } = said.params as { a: number; b: number };
        expect((one.step.answer + 1) * b).toBeGreaterThan(a);
        expect(twa('remQuotientOneMore', { a, b })).toMatch(/nhân lại/);
        expect(twa('remQuotientOneMore', { a, b })).not.toMatch(/cộng thêm/);
        checked++;
      }
    expect(checked).toBeGreaterThan(20);
    setLanguage('en');
    expect(twa('remQuotientOneMore', { a: 17, b: 5 })).toMatch(/[Mm]ultiply it back/);
  });

  it('a bag with one colour only: "possible" is asked to look for another colour', () => {
    let checked = 0;
    for (const one of asked('chance-bag')) {
      if (one.step.kind !== 'choice') continue;
      const possible = one.step.options.find((o) => o.misconception === 'possible-when-certain');
      if (!possible || one.step.prompt.key.endsWith('EventTwo')) continue; // two draws: another remark
      const [vi, en] = remarks(one, possible.id);
      expect(vi).toMatch(/màu nào khác/);
      expect(vi?.toLowerCase()).not.toContain('chắc chắn');
      expect(en).toMatch(/any other colour/);
      expect(en?.toLowerCase()).not.toContain('certain');
      checked++;
    }
    expect(checked).toBeGreaterThan(10);
  });

  it('a table with one row: no remark speaks of a row', () => {
    let checked = 0;
    for (const one of asked('table-read')) {
      const scene = one.item.scene as { rows?: unknown[] } | undefined;
      if (one.step.kind !== 'choice' || scene?.rows?.length !== 1) continue;
      for (const wrong of one.step.options.filter((o) => !o.correct)) {
        if (wrong.misconception === 'wrong-total') continue; // the child did add the whole row up
        for (const text of remarks(one, wrong.id)) {
          expect(text).not.toMatch(/hàng đề hỏi|\brow\b/);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(50);
  });
});
