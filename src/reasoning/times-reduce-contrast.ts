// The thêm / gấp / bớt / giảm contrast (Math plan Phase 9, B24 and B27): from one
// start number a and one n, the four operations give four different numbers. A
// contrast item asks for two of them; both questions show the same four numbers,
// so a child cannot answer by elimination. Each wrong number is tagged with the
// mix-up it stands for.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import { type Candidate, optionsFrom, ref } from './reasoning-distractors';
import { MAX_NUMBER } from './reasoning-ranges';
import type { Misconception, ReasoningStep } from './reasoning-types';

export type ContrastOp = 'them' | 'gap' | 'bot' | 'giam';

export const contrastValues = (a: number, n: number): Readonly<Record<ContrastOp, number>> => ({
  them: a + n,
  gap: a * n,
  bot: a - n,
  giam: a / n,
});

const TAGS: Readonly<Record<ContrastOp, Partial<Record<ContrastOp, Misconception>>>> = {
  them: { gap: 'gap-not-them', bot: 'wrong-inverse', giam: 'wrong-step' },
  gap: { them: 'them-not-gap', giam: 'wrong-inverse', bot: 'wrong-step' },
  bot: { giam: 'giam-not-bot', them: 'wrong-inverse', gap: 'wrong-step' },
  giam: { bot: 'bot-not-giam', gap: 'wrong-inverse', them: 'wrong-step' },
};

const ASK: Readonly<Record<ContrastOp, string>> = {
  them: 'askThemN',
  gap: 'askGapN',
  bot: 'askBotN',
  giam: 'askGiamN',
};

/** A start number a (a multiple of n) whose four results are distinct, ≥ 1 and ≤ 100. */
export function pickContrastPair(rng: Rng, factors: readonly number[]): [number, number] {
  for (let t = 0; t < 500; t++) {
    const n = pick(rng, factors);
    const maxK = Math.floor(MAX_NUMBER / (n * n));
    if (maxK < 2) continue;
    const a = n * randInt(rng, 2, maxK);
    const values = Object.values(contrastValues(a, n));
    if (a - n < 1) continue;
    if (new Set(values).size === 4) return [a, n];
  }
  return [12, 3];
}

function contrastStep(
  rng: Rng,
  asked: ContrastOp,
  a: number,
  n: number,
  again: boolean,
): ReasoningStep {
  const values = contrastValues(a, n);
  const candidates: Candidate<number>[] = (Object.keys(values) as ContrastOp[])
    .filter((op) => op !== asked)
    .map((op) => ({ value: values[op], misconception: TAGS[asked][op] as Misconception }));
  const label = (v: number) => ref('num', { n: v });
  return {
    kind: 'choice',
    prompt: ref(ASK[asked], again ? { a, n, again: 1 } : { a, n }),
    options: optionsFrom(rng, values[asked], candidates, label),
  };
}

/** The two contrast questions for (a, n), in a random order. */
export function contrastSteps(
  rng: Rng,
  pair: readonly [ContrastOp, ContrastOp],
  a: number,
  n: number,
): ReasoningStep[] {
  const order = rng() < 0.5 ? pair : ([pair[1], pair[0]] as const);
  return order.map((op, i) => contrastStep(rng, op, a, n, i === 1));
}
