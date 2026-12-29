// "Which number is the greatest?": three numbers, then four with
// neighbours among them, then four sums whose answers are compared. The
// winning sum's sign is chosen first, so the sign alone never gives it away,
// and both signs always stand among the choices.
import { type Rng, randInt } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { ChoiceOption } from '../../reasoning/reasoning-types';
import { type Grade1Generator, NO_PROMPT } from '../grade1-item';

type Sign = '+' | '−';
interface Sum {
  readonly a: number;
  readonly sign: Sign;
  readonly b: number;
  readonly value: number;
}

const shuffled = <T>(rng: Rng, items: readonly T[]): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randInt(rng, 0, i);
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
};

function numbers(rng: Rng, tier: SkillTier): number[] {
  const count = tier === 1 ? 3 : 4;
  for (;;) {
    const values = shuffled(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, count);
    if (tier === 2) {
      const sorted = [...values].sort((x, y) => x - y);
      if (!sorted.some((v, i) => i > 0 && v === (sorted[i - 1] as number) + 1)) continue;
    }
    // Zero at most one time in eight.
    if (values.includes(0) && rng() < 0.85) continue;
    return values;
  }
}

function sumWith(rng: Rng, sign: Sign, value: number): Sum | null {
  for (let tries = 0; tries < 40; tries++) {
    const a = randInt(rng, 0, 10);
    const b = sign === '+' ? value - a : a - value;
    if (b < 0 || b > 10) continue;
    if (a === 0 || b === 0) continue;
    return { a, sign, b, value };
  }
  return null;
}

function sums(rng: Rng, greatest: boolean): { choices: Sum[]; winner: Sum } {
  for (;;) {
    const winnerSign: Sign = rng() < 0.5 ? '+' : '−';
    const winnerValue = greatest ? randInt(rng, 6, 10) : randInt(rng, 0, 4);
    const winner = sumWith(rng, winnerSign, winnerValue);
    if (!winner) continue;
    const others: Sum[] = [];
    // Both signs among the choices, whatever the winner's sign.
    const signs: Sign[] = shuffled(rng, [winnerSign === '+' ? '−' : '+', '+', '−'] as Sign[]);
    for (const sign of signs) {
      const value = greatest ? randInt(rng, 0, winnerValue - 1) : randInt(rng, winnerValue + 1, 10);
      const sum = sumWith(rng, sign, value);
      if (sum) others.push(sum);
    }
    if (others.length < 3) continue;
    const names = [winner, ...others].map((s) => `${s.a}${s.sign}${s.b}`);
    if (new Set(names).size < 4) continue;
    const choices = shuffled(rng, [winner, ...others]);
    // The answer to choose is unique, checked as the question is made.
    const extreme = greatest
      ? Math.max(...choices.map((s) => s.value))
      : Math.min(...choices.map((s) => s.value));
    if (choices.filter((s) => s.value === extreme).length !== 1) continue;
    // A sum that comes to zero at most one time in eight.
    if (choices.some((s) => s.value === 0) && rng() < 0.8) continue;
    return { choices, winner };
  }
}

export const greatestLeast: Grade1Generator = (rng, tier) => {
  const greatest = rng() < 0.5;
  if (tier === 3) {
    const { choices, winner } = sums(rng, greatest);
    const options: ChoiceOption[] = choices.map((sum) => ({
      id: `${sum.a}${sum.sign}${sum.b}`,
      label: { key: 'sumChoice', params: { a: sum.a, sign: sum.sign, b: sum.b } },
      correct: sum === winner,
    }));
    return {
      skillId: 'g1-greatest-least',
      tier,
      story: {
        key: greatest ? 'whichSumGreatest' : 'whichSumLeast',
        params: {
          choices: [...choices]
            .map((s) => `${s.a}${s.sign}${s.b}`)
            .sort()
            .join(','),
        },
      },
      steps: [{ kind: 'choice', prompt: NO_PROMPT, options }],
      work: [],
      hints: [[{ key: 'lookEachSum' }, { key: 'planCompareResults' }]],
      rare: choices.some((s) => s.value === 0),
      numbers: [...choices]
        .map((s) => `${s.a}${s.sign}${s.b}`)
        .sort()
        .join(','),
    };
  }
  const values = numbers(rng, tier);
  const answer = greatest ? Math.max(...values) : Math.min(...values);
  return {
    skillId: 'g1-greatest-least',
    tier,
    story: {
      key: greatest ? 'whichGreatest' : 'whichLeast',
      params: { choices: [...values].sort((x, y) => x - y).join(',') },
    },
    steps: [
      {
        kind: 'choice',
        prompt: NO_PROMPT,
        options: values.map((n) => ({
          id: String(n),
          label: { key: 'numberChoice', params: { n } },
          correct: n === answer,
        })),
      },
    ],
    work: [],
    hints: [
      [{ key: 'lookEachNumber' }, { key: greatest ? 'planCountToTen' : 'planCountFromZero' }],
    ],
    rare: values.includes(0),
    numbers: [...values].sort((x, y) => x - y).join(','),
  };
};
