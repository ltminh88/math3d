// A skill question in English mode: its hints (every rung, every skill), praise /
// correction lines, button labels and reward pop all read in English, like the
// table item's hint since #223. The reward pop still says "xu" (RED-first).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { dailyRewardPopText } from '../learning/scoring';
import { mulberry32 } from '../learning/seeded-rng';
import { SKILL_CATALOG } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningHint } from '../levels/shared/reasoning-round-hints';
import { trr } from '../levels/shared/reasoning-round-strings';
import { itemForSkill } from '../practice/item-for-skill';
import type { PracticeItem } from '../practice/practice-scene';
import { explainWrongAnswer } from '../practice/wrong-answer-explanation';
import { twa } from '../practice/wrong-answer-strings';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import { td } from './daily-practice-strings';

const VIETNAMESE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const UNRENDERED = /[{}]|^(reasoning|daily|wrongAnswer)\./;

beforeEach(() => setLanguage('en'));
afterEach(() => setLanguage('vi'));

const tryItem = (id: string, seed: number, tier: SkillTier): PracticeItem | null => {
  try {
    return itemForSkill(id, mulberry32(seed), tier);
  } catch {
    return null;
  }
};

describe('skill question in English', () => {
  it('hints read in English at every rung, for every skill', () => {
    const bad: string[] = [];
    let checked = 0;
    for (const { id } of SKILL_CATALOG)
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 3; seed++) {
          const item = tryItem(id, seed, tier);
          if (!item) continue;
          for (const index of playableSteps(item).keys())
            for (const rung of [1, 2, 3]) {
              const text = reasoningHint(item, rung, index);
              checked++;
              if (VIETNAMESE.test(text) || UNRENDERED.test(text))
                bad.push(`${id} t${tier} s${seed} step ${index} rung ${rung}: ${text}`);
            }
        }
    expect(checked).toBeGreaterThan(1000);
    expect(bad.slice(0, 5)).toEqual([]);
  });

  it('praise, correction and button labels read in English', () => {
    for (const key of ['correct', 'revealed', 'stepRight', 'wrong', 'hint', 'badge'] as const) {
      const text = trr(key);
      expect(text, `trr ${key}`).not.toMatch(VIETNAMESE);
      expect(text, `trr ${key}`).not.toMatch(UNRENDERED);
    }
    for (const key of ['leave', 'seeResult', 'next', 'alreadyDone'] as const) {
      const text = td(key);
      expect(text, `td ${key}`).not.toMatch(VIETNAMESE);
      expect(text, `td ${key}`).not.toMatch(UNRENDERED);
    }
    expect(td('itemOf', { n: 2, total: 10 }), 'td itemOf').not.toMatch(VIETNAMESE);
    // A recognised wrong answer explains in English, not Vietnamese.
    let explained = 0;
    for (const { id } of SKILL_CATALOG) {
      if (explained > 0) break;
      for (const tier of [1, 2, 3] as SkillTier[]) {
        const item = tryItem(id, 0, tier);
        if (!item) continue;
        for (const [index, step] of playableSteps(item).entries()) {
          if (step.kind !== 'number') continue;
          const wrong = step.answer + 1;
          const found = explainWrongAnswer({
            skillId: id,
            tier,
            item,
            stepIndex: index,
            answer: wrong,
            missNumber: 1,
          });
          if (!found) continue;
          explained++;
          const text = twa(found.key, found.params);
          expect(text, `${id} wrong-answer`).not.toMatch(VIETNAMESE);
          expect(text, `${id} wrong-answer`).not.toMatch(UNRENDERED);
        }
        if (explained > 0) break;
      }
    }
    expect(explained).toBeGreaterThan(0);
  });

  it('the reward pop reads in English', () => {
    const pop = dailyRewardPopText({ correct: true, firstTry: true, usedHint: false });
    expect(pop).toBe('+5 coins');
  });
});
