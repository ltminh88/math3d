// KNTT B1 / B46 / B60: ordering numbers to 1 000 / 10 000 / 100 000. Tiers raise the traps
// (same digits permuted, crossing a hundred, equal prefixes), never the size. Ordering is
// sequential choice steps (pick the 1st, then the 2nd, ... and type the last): the kit's
// multi-select is set-only, so it cannot test an order.
// Split from compare-order-generators.ts (Math plan Phase 7), seed-equal.
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { ChoiceOption, PromptRef, ReasoningStep } from '../reasoning/reasoning-types';
import { numberChoiceStepFromList, numberItem } from './numbers-distractors';
import { fromDigits } from './numbers-ranges';
import { pickNumber } from './place-value-generators';

/** A choice among the numbers still unpicked; the right one is `want`. */
function orderChoiceStep(
  rng: Rng,
  prompt: PromptRef,
  remaining: readonly number[],
  want: number,
): ReasoningStep {
  const options: ChoiceOption[] = remaining.map((v, i) => ({
    id: `o${i}`,
    label: ref('num', { n: v }),
    correct: v === want,
    ...(v === want ? {} : { misconception: 'near-miss' as const }),
  }));
  return { kind: 'choice', prompt, options: shuffle(rng, options) };
}

/** Order `numbers` by picking them one by one, then typing the last one. */
function orderItem(
  skillId: string,
  tier: SkillTier,
  rng: Rng,
  numbers: readonly number[],
  ascending: boolean,
): PracticeItem {
  const sorted = [...numbers].sort((x, y) => (ascending ? x - y : y - x));
  const remaining = [...numbers];
  const steps: ReasoningStep[] = [];
  const ordinals = ['i:first', 'i:second', 'i:third'] as const;
  const firstPos = ascending ? 'i:smallest' : 'i:largest';
  const lastPos = ascending ? 'i:largest' : 'i:smallest';
  for (let k = 0; k < numbers.length - 1; k++) {
    const want = sorted[k] as number;
    steps.push(
      orderChoiceStep(
        rng,
        ref('askOrder', { ord: ordinals[k] as string, pos: k === 0 ? firstPos : 'i:next' }),
        remaining,
        want,
      ),
    );
    remaining.splice(remaining.indexOf(want), 1);
  }
  steps.push(numberStep(ref('askLast', { pos: lastPos }), sorted.at(-1) as number));
  return numberItem(
    skillId,
    tier,
    ref(ascending ? 'orderAsc' : 'orderDesc', { list: numbers.join(', ') }),
    steps,
  );
}

/** "Which is the largest / smallest?" — one choice step among exactly these numbers. */
function maxMinItem(
  skillId: string,
  tier: SkillTier,
  rng: Rng,
  numbers: readonly number[],
): PracticeItem {
  const askMax = rng() < 0.5;
  const want = askMax ? Math.max(...numbers) : Math.min(...numbers);
  return numberItem(skillId, tier, ref('maxMin', { list: numbers.join(', ') }), [
    numberChoiceStepFromList(rng, ref(askMax ? 'askMax' : 'askMin'), numbers, want),
  ]);
}

/** `count` distinct numbers with `digits` digits, all inside the range. */
function distinctNumbers(rng: Rng, digits: 3 | 4 | 5, count: number): number[] {
  const out: number[] = [];
  while (out.length < count) {
    const n = pickNumber(rng, digits, 'plain');
    if (!out.includes(n)) out.push(n);
  }
  return out;
}

/** Four distinct permutations of the same three digits (T2 order trap). */
function sameDigitsFour(rng: Rng): number[] {
  const digits = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
  const perms = new Set<number>();
  for (const [i, j, k] of [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
  ] as const)
    perms.add(fromDigits([digits[i] as number, digits[j] as number, digits[k] as number]));
  return [...perms];
}
/** Order to 1 000: T1 three numbers, T2 same digits permuted, T3 across a hundred. */
export const numOrder1000 = (rng: Rng, tier: SkillTier): PracticeItem => {
  const skillId = 'num-order-1000';
  const ascending = rng() < 0.5;
  if (tier === 1) {
    const numbers = distinctNumbers(rng, 3, 3);
    return rng() < 0.5
      ? orderItem(skillId, 1, rng, numbers, ascending)
      : maxMinItem(skillId, 1, rng, numbers);
  }
  if (tier === 2) return orderItem(skillId, 2, rng, sameDigitsFour(rng), ascending);
  // The crossing form has only 4 bases, so it stays rare; the bulk is a general order
  // and the equal-prefix largest/smallest.
  const roll = rng();
  if (roll < 0.2) {
    const base = pick(rng, [97, 98, 99, 997]);
    return orderItem(skillId, 3, rng, [base, base + 1, base + 2, base + 3], ascending);
  }
  if (roll < 0.6) return orderItem(skillId, 3, rng, distinctNumbers(rng, 3, 4), ascending);
  const h = randInt(rng, 1, 9);
  const t = randInt(rng, 0, 9);
  const ones = shuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
  return maxMinItem(
    skillId,
    3,
    rng,
    ones.map((o) => h * 100 + t * 10 + o),
  );
};

/** Order to 10 000: T1 three numbers, T2 four, T3 3- vs 4-digit + equal prefixes. */
export const numOrder10000 = (rng: Rng, tier: SkillTier): PracticeItem => {
  const skillId = 'num-order-10000';
  const ascending = rng() < 0.5;
  if (tier === 1) {
    const numbers = distinctNumbers(rng, 4, 3);
    return rng() < 0.5
      ? orderItem(skillId, 1, rng, numbers, ascending)
      : maxMinItem(skillId, 1, rng, numbers);
  }
  if (tier === 2) return orderItem(skillId, 2, rng, distinctNumbers(rng, 4, 4), ascending);
  // The crossing form has only 2 bases, so it stays rare; the bulk is a general order
  // and the equal-prefix largest/smallest.
  const roll = rng();
  if (roll < 0.2) {
    const base = pick(rng, [998, 999]);
    return orderItem(skillId, 3, rng, [base, base + 1, base + 2, base + 3], ascending);
  }
  if (roll < 0.6) return orderItem(skillId, 3, rng, distinctNumbers(rng, 4, 4), ascending);
  const prefix = randInt(rng, 100, 999);
  const ones = shuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
  return maxMinItem(
    skillId,
    3,
    rng,
    ones.map((o) => prefix * 10 + o),
  );
};

/** Order to 100 000: T1 three numbers, T2 four, T3 largest / smallest from five digits. */
export const numOrder100000 = (rng: Rng, tier: SkillTier): PracticeItem => {
  const skillId = 'num-order-100000';
  const ascending = rng() < 0.5;
  if (tier === 1) {
    const numbers = distinctNumbers(rng, 5, 3);
    return rng() < 0.5
      ? orderItem(skillId, 1, rng, numbers, ascending)
      : maxMinItem(skillId, 1, rng, numbers);
  }
  if (tier === 2) return orderItem(skillId, 2, rng, distinctNumbers(rng, 5, 4), ascending);
  const digits = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
  const desc = [...digits].sort((x, y) => y - x);
  const asc = [...digits].sort((x, y) => x - y);
  return numberItem(skillId, 3, ref('makeMaxMin', { digits: digits.join(', ') }), [
    numberStep(ref('askLargest'), fromDigits(desc)),
    numberStep(ref('askSmallest'), fromDigits(asc)),
  ]);
};
