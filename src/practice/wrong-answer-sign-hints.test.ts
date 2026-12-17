// Two choose-sign misses that used to fall back to the generic sentence
// now get their own nudge naming the item's two numbers — a
// subtraction the first number cannot cover (a < b), and a division that
// does not share out evenly. Everything else is unchanged: a workable wrong
// sign still asks the child to try it, and out-of-scope misses (× or +
// over 100, the two-blank form) keep the generic sentence.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemForSkill } from './item-for-skill';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';
import { twa } from './wrong-answer-strings';

afterEach(() => setLanguage('vi'));

const explain = (item: PracticeItem, answer: string) =>
  explainWrongAnswer({
    skillId: item.skillId,
    tier: item.tier,
    item,
    stepIndex: 0,
    answer,
    missNumber: 1,
  });

/** First real generated tier-1 item whose bare text is `text`. */
function itemWithText(text: string): PracticeItem {
  for (let seed = 0; seed < 20000; seed++) {
    const item = itemForSkill('expr-choose-sign', mulberry32(seed), 1);
    if (item.story.params?.text === text) return item;
  }
  throw new Error(`no generated item with text ${text}`);
}

function optionId(item: PracticeItem, op: string): string {
  const step = item.steps[0];
  if (step?.kind !== 'choice') throw new Error('choice');
  const found = step.options.find((o) => String(o.label.params?.text) === op);
  if (!found) throw new Error(`no ${op} option`);
  return found.id;
}

describe('sign-choice nudges', () => {
  it('2 ? 4 = 8 picking − asks whether 2 is enough to take 4 away (vi + en)', () => {
    const item = itemWithText('2 ? 4 = 8');
    const got = explain(item, optionId(item, '−'));
    expect(got).toEqual({ key: 'signSubInsufficient', params: { a: 2, b: 4 } });
    if (!got) throw new Error('explained');
    setLanguage('vi');
    expect(twa(got.key, got.params)).toBe('Thử nhìn nhé: 2 có đủ để bớt đi 4 không nhỉ?');
    setLanguage('en');
    expect(twa(got.key, got.params)).toBe('Look again: is 2 enough to take 4 away?');
  });

  it('13 ? 3 = 10 picking : asks whether 13 splits equally into 3 groups (vi + en)', () => {
    const item = itemWithText('13 ? 3 = 10');
    const got = explain(item, optionId(item, ':'));
    expect(got).toEqual({ key: 'signDivInexact', params: { a: 13, b: 3 } });
    if (!got) throw new Error('explained');
    setLanguage('vi');
    expect(twa(got.key, got.params)).toBe('Thử xem nhé: 13 có chia đều cho 3 được không nhỉ?');
    setLanguage('en');
    expect(twa(got.key, got.params)).toBe('Have a look: can 13 be split equally into 3 groups?');
  });

  it('sweep: the two nudges replace every generic fallback for their reasons', () => {
    // Only the in-scope counts are pinned, plus tier 1's null: 0 where no
    // generic fallback remains. Tier 2's generic remainder stays unpinned
    // so a later nudge for another reason does not redden this sweep.
    const expected: Record<number, Record<string, number>> = {
      1: { signMismatch: 46429, signSubInsufficient: 2799, signDivInexact: 10772, null: 0 },
      2: { signMismatch: 34567, signSubInsufficient: 2629, signDivInexact: 11871 },
    };
    for (const tier of [1, 2] as SkillTier[]) {
      const counts: Record<string, number> = {
        signMismatch: 0,
        signSubInsufficient: 0,
        signDivInexact: 0,
        null: 0,
      };
      let zeroDivisor = 0;
      for (let seed = 0; seed < 20000; seed++) {
        const item = itemForSkill('expr-choose-sign', mulberry32(seed), tier);
        const [lhs] = String(item.story.params?.text).split(' = ');
        const [, b] = (lhs ?? '').split(' ? ').map(Number) as [number, number];
        if (b === 0) zeroDivisor++;
        const step = item.steps[0];
        if (step?.kind !== 'choice') throw new Error('choice');
        for (const o of step.options.filter((x) => !x.correct)) {
          const got = explain(item, o.id);
          counts[got?.key ?? 'null'] = (counts[got?.key ?? 'null'] ?? 0) + 1;
        }
      }
      for (const [key, value] of Object.entries(expected[tier] ?? {})) {
        expect(counts[key], `tier ${tier} ${key}`).toBe(value);
      }
      // Choose-sign items never show b = 0, so the division nudge never has
      // to cover it; the explainer still keeps the generic sentence there.
      expect(zeroDivisor, `tier ${tier} b=0`).toBe(0);
    }
  }, 120_000);
});
