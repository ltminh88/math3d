// Math plan Phase 7 (KNTT B45 / B59): neighbours, three consecutive numbers,
// stated-step sequences and the number line for numbers to 10 000 / 100 000.
// Every number stays in 0..range; tier 1 never crosses a round number, tier 2+
// crosses a round hundred / thousand (/ ten thousand), which is the trap.
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { numberItem, numberLineScene } from './numbers-distractors';

/** A large-number skill: its id and how many digits its numbers have. */
export interface LargeSkill {
  readonly skillId: string;
  readonly digits: 4 | 5;
}

const LETTERS = ['A', 'B'] as const;
const lowOf = (s: LargeSkill) => 10 ** (s.digits - 1);
const highOf = (s: LargeSkill) => 10 ** s.digits;

/** A D-digit number whose ones digit is in [onesLo, onesHi] (no crossing nearby). */
const plainNumber = (rng: Rng, s: LargeSkill, onesLo: number, onesHi: number): number =>
  10 * randInt(rng, lowOf(s) / 10, highOf(s) / 10 - 1) + randInt(rng, onesLo, onesHi);

/** A round hundred / thousand (/ ten thousand) r with lo < r ≤ hi (r = hi is the range edge). */
function roundNumber(rng: Rng, s: LargeSkill, allowTop: boolean): number {
  const place = pick(rng, s.digits === 4 ? [100, 1000] : [100, 1000, 10000]);
  const kMax = highOf(s) / place - (allowTop ? 0 : 1);
  return place * randInt(rng, lowOf(s) / place + 1, kMax);
}

/** Neighbours: T1 inside a ten, T2+ the number before or at a round number. */
export function largeNeighbours(rng: Rng, tier: SkillTier, s: LargeSkill): PracticeItem {
  let n: number;
  if (tier === 1) n = plainNumber(rng, s, 1, 8);
  else if (rng() < 0.5) n = roundNumber(rng, s, false);
  else n = roundNumber(rng, s, true) - 1;
  return numberItem(s.skillId, tier, ref('neighbors', { n }), [
    numberStep(ref('askPrev'), n - 1),
    numberStep(ref('askNext'), n + 1),
  ]);
}

const boxSteps = (a: number, b: number): ReasoningStep[] => [
  numberStep(ref('askMissingLabel', { label: 'A' }), a),
  numberStep(ref('askMissingLabel', { label: 'B' }), b),
];

/** Three consecutive numbers: write the next two (T1 inside a ten), or the two before (T2+). */
export function largeConsecutive(rng: Rng, tier: SkillTier, s: LargeSkill): PracticeItem {
  if (tier === 1) {
    const a = plainNumber(rng, s, 0, 7);
    return numberItem(s.skillId, 1, ref('consecutiveFromFirst', { a }), boxSteps(a + 1, a + 2));
  }
  if (rng() < 0.5) {
    const r = roundNumber(rng, s, true);
    const a = r === highOf(s) ? r - 2 : r - pick(rng, [1, 2]);
    return numberItem(s.skillId, tier, ref('consecutiveFromFirst', { a }), boxSteps(a + 1, a + 2));
  }
  const c = roundNumber(rng, s, false) + pick(rng, [0, 1]);
  return numberItem(s.skillId, tier, ref('consecutiveToLast', { c }), boxSteps(c - 2, c - 1));
}

/**
 * A stated-step sequence (T2+): five terms, each a multiple of the step (round
 * runs), every term in lo..hi. T2 one gap, T3 two lettered gaps.
 */
export function largeSequence(rng: Rng, tier: SkillTier, s: LargeSkill): PracticeItem {
  const step = pick(rng, [1, 10, 100, 1000]);
  const dir = rng() < 0.5 ? 1 : -1;
  const lo = Math.ceil(lowOf(s) / step);
  const hi = Math.floor(highOf(s) / step);
  const k = dir === 1 ? randInt(rng, lo, hi - 4) : randInt(rng, lo + 4, hi);
  const terms = [0, 1, 2, 3, 4].map((i) => step * (k + dir * i));
  const gaps =
    tier === 2
      ? [randInt(rng, 1, 3)]
      : shuffle(rng, [1, 2, 3, 4])
          .slice(0, 2)
          .sort((x, y) => x - y);
  const shown = terms.map((t, i) => {
    const g = gaps.indexOf(i);
    if (g === -1) return String(t);
    return gaps.length === 1 ? '?' : `? (ô ${LETTERS[g]})`;
  });
  const story = ref(dir === 1 ? 'sequenceStepUp' : 'sequenceStepDown', {
    step,
    seq: shown.join(', '),
  });
  const steps =
    gaps.length === 1
      ? [numberStep(ref('askMissing'), terms[gaps[0] as number] as number)]
      : gaps.map((g, i) =>
          numberStep(ref('askMissingLabel', { label: LETTERS[i] as string }), terms[g] as number),
        );
  return numberItem(s.skillId, tier, story, steps);
}

/**
 * The number line (tia số, T2+): four evenly spaced marks, a big gap (1 000 or
 * 10 000, may start at 0) or a small one (100 or 1 000, D-digit marks). T2 one
 * mark is '?', T3 two; the letters follow the marks left to right.
 */
export function largeNumberLine(rng: Rng, tier: SkillTier, s: LargeSkill): PracticeItem {
  const big = s.digits === 4 ? 1000 : 10000;
  const gap = pick(rng, [big, big / 10]);
  const kLo = gap === big ? 0 : lowOf(s) / gap;
  const start = gap * randInt(rng, kLo, highOf(s) / gap - 3);
  const marks = [0, 1, 2, 3].map((i) => start + i * gap);
  const missing =
    tier === 2
      ? [randInt(rng, 1, 3)]
      : shuffle(rng, [1, 2, 3])
          .slice(0, 2)
          .sort((x, y) => x - y);
  const steps = missing.map((m, i) =>
    numberStep(ref('askTickLabel', { label: LETTERS[i] as string }), marks[m] as number),
  );
  return numberItem(
    s.skillId,
    tier,
    ref('numberLineRead'),
    steps,
    numberLineScene(marks, missing, gap),
  );
}
