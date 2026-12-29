// "2 + 3 + 4 = ?": two signs, worked left to right, every step within
// 0-10. Tier 1 keeps both signs the same, tier 2 mixes them, tier 3 hides
// the last number or asks for the comparison sign. Zero is rare.
import { type Rng, randInt } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { PromptRef } from '../../reasoning/reasoning-types';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';
import { signOptions } from '../sign-options';

type Sign = '+' | '−';
const apply = (a: number, sign: Sign, b: number): number => (sign === '+' ? a + b : a - b);

interface Chain {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly first: Sign;
  readonly second: Sign;
  readonly middle: number;
  readonly answer: number;
  readonly rare: boolean;
}

function chain(rng: Rng, tier: SkillTier): Chain {
  for (;;) {
    const first: Sign = rng() < 0.5 ? '+' : '−';
    const second: Sign =
      tier === 1 ? first : tier === 2 ? (first === '+' ? '−' : '+') : rng() < 0.5 ? '+' : '−';
    const a = randInt(rng, 0, 10);
    const b = randInt(rng, 0, 10);
    const middle = apply(a, first, b);
    if (middle < 0 || middle > 10) continue;
    const c = randInt(rng, 0, 10);
    const answer = apply(middle, second, c);
    if (answer < 0 || answer > 10) continue;
    const rare = a === 0 || b === 0 || c === 0 || middle === 0 || answer === 0;
    // Zero at most one time in eight.
    if (rare && rng() < 0.93) continue;
    return { a, b, c, first, second, middle, answer, rare };
  }
}

export const twoSigns: Grade1Generator = (rng, tier) => {
  const { a, b, c, first, second, answer, rare } = chain(rng, tier);
  const base: Pick<Grade1Item, 'skillId' | 'tier' | 'work' | 'sum' | 'rare' | 'numbers'> = {
    skillId: 'g1-two-signs',
    tier,
    work: [],
    sum: `${a}${first}${b}${second}${c}`,
    rare,
    numbers: `${a}${first}${b}${second}${c}`,
  };
  if (tier === 3 && rng() < 0.5) {
    // Comparison: choose the sign first so each comes about a third of the
    // time, then a right side that makes it true.
    const wanted = randInt(rng, 0, 2);
    const d =
      wanted === 0
        ? randInt(rng, 1, Math.max(1, answer - 1))
        : wanted === 2
          ? answer
          : randInt(rng, Math.min(10, answer + 1), 10);
    if (
      (wanted === 0 && answer < 2) ||
      (wanted === 2 && answer === 0) ||
      (wanted === 1 && answer === 10)
    ) {
      // No room on that side: fall back to the missing-number form below.
    } else
      return {
        ...base,
        story: { key: 'twoSignsCompare', params: { a, first, b, second, c, d } } as PromptRef,
        steps: [{ kind: 'choice', prompt: NO_PROMPT, options: signOptions(answer, d) }],
        hints: [
          [
            { key: 'lookCompareLeft', params: { a, first, b } },
            { key: 'planCompareLeft', params: { c, d } },
          ],
        ],
      };
  }
  if (tier === 3)
    return {
      ...base,
      story: { key: 'twoSignsMissing', params: { a, first, b, second, d: answer } } as PromptRef,
      steps: [{ kind: 'number', prompt: NO_PROMPT, answer: c }],
      hints: [
        [
          { key: 'lookFirstTwo', params: { a, first, b } },
          { key: second === '+' ? 'planMissingAdd' : 'planMissingTake', params: { d: answer } },
        ],
      ],
    };
  return {
    ...base,
    story: { key: 'twoSigns', params: { a, first, b, second, c } } as PromptRef,
    steps: [{ kind: 'number', prompt: NO_PROMPT, answer }],
    hints: [
      [
        { key: 'lookFirstTwo', params: { a, first, b } },
        { key: 'planLeftToRight', params: { c } },
      ],
    ],
  };
};
