// Two promises the hint sentences make that no single table can check: a hint key is read from
// the one table that holds it, and what a digit-step hint says about the extra 1 is true of the
// numbers on screen ("7 + 1 + 1" carries its last 1, "8 − 1 − 6" lent its middle one).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import { ARITHMETIC_HINT_STRINGS } from './arithmetic-hint-strings';
import { isNumberHintKey, numberHintTable } from './number-hint-strings';
import { reasoningHint } from './reasoning-round-hints';
import { trr } from './reasoning-round-strings';

describe('hint tables and digit steps', () => {
  it('a hint key lives in one table only, so no table hides a sentence of another', () => {
    const arithmetic = Object.keys(ARITHMETIC_HINT_STRINGS.vi);
    const number = Object.keys(numberHintTable.vi);
    // The reasoning table gives back the key itself for a sentence it does not hold.
    const inReasoning = (key: string) => trr(key as never) !== `reasoningRound.${key}`;
    expect(inReasoning('lookAny')).toBe(true);
    expect(arithmetic.filter(isNumberHintKey)).toEqual([]);
    expect([...arithmetic, ...number].filter(inReasoning)).toEqual([]);
  });

  it('the extra 1 of a digit step stands where its hint says', () => {
    const wrong: string[] = [];
    const seen = { add: 0, sub: 0 };
    for (const id of ['add-4digit', 'add-5digit', 'sub-4digit', 'sub-5digit', 'add-sub-column'])
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 1; seed <= 200; seed++) {
          const item = itemForSkill(id, mulberry32(seed), tier);
          playableSteps(item).forEach((step, index) => {
            if (!step.prompt.key.startsWith('columnDigit')) return;
            const numbers = String(step.prompt.params?.text).split(/ [+−] /);
            const sub = item.story.params?.op === '−';
            const hint = reasoningHint(item, 2, index);
            if (!hint.includes(sub ? 'số 1 ở giữa' : 'số 1 ở cuối'))
              wrong.push(`${step.prompt.params?.text}: ${hint}`);
            if (numbers.length !== 3) return;
            seen[sub ? 'sub' : 'add']++;
            if (numbers[sub ? 1 : 2] !== '1') wrong.push(`${step.prompt.params?.text}: no extra 1`);
          });
        }
    expect(wrong.slice(0, 5)).toEqual([]);
    expect(seen.add).toBeGreaterThan(100);
    expect(seen.sub).toBeGreaterThan(100);
  });
});
