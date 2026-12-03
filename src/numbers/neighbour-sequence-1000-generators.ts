// KNTT B1: neighbours and step-1 sequences of numbers to 1 000. Tiers raise the traps
// (crossing a hundred, the 999/1000 edge, two gaps), never the size. From tier 2 the
// sequence items carry a number-line picture as plain data.
// Split from place-value-generators.ts (Math plan Phase 7), seed-equal.
import { pick, type Rng, randInt } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import { numberItem, numberLineScene } from './numbers-distractors';

/** Neighbours (B1): T1 inside a ten, T2 across a hundred, T3 three in a row. */
export const numNeighbors1000 = (rng: Rng, tier: SkillTier): PracticeItem => {
  const skillId = 'num-neighbors-1000';
  if (tier === 1) {
    const twoDigit = rng() < 0.4;
    const n = twoDigit
      ? randInt(rng, 1, 9) * 10 + randInt(rng, 2, 8)
      : randInt(rng, 1, 9) * 100 + randInt(rng, 0, 9) * 10 + randInt(rng, 2, 8);
    return numberItem(skillId, 1, ref('neighbors', { n }), [
      numberStep(ref('askPrev'), n - 1),
      numberStep(ref('askNext'), n + 1),
    ]);
  }
  if (tier === 2) {
    // Every hundred boundary: the round hundred itself (prev crosses), the number just
    // past it (prev is the round hundred) and the number just before the next (next crosses).
    const n = pick(
      rng,
      [
        100, 200, 300, 400, 500, 600, 700, 800, 900, 101, 201, 301, 401, 501, 601, 701, 801, 901,
        199, 299, 399, 499, 599, 699, 799, 899, 999,
      ],
    );
    return numberItem(skillId, 2, ref('neighbors', { n }), [
      numberStep(ref('askPrev'), n - 1),
      numberStep(ref('askNext'), n + 1),
    ]);
  }
  const s = pick(rng, [1, -1] as const);
  const a = s === 1 ? (rng() < 0.15 ? 998 : randInt(rng, 100, 997)) : randInt(rng, 3, 1000);
  return numberItem(skillId, 3, ref('neighborsTrio', { a, b: a + s }), [
    numberStep(ref('askMissing'), a + 2 * s),
  ]);
};

/** Sequences of step 1 (B1): T1 up, T2 down (sometimes from 1000), T3 two gaps. */
export const numSequence1000 = (rng: Rng, tier: SkillTier): PracticeItem => {
  const skillId = 'num-sequence-1000';
  if (tier === 1) {
    const a = randInt(rng, 100, 996);
    return numberItem(skillId, 1, ref('sequence', { a, b: a + 1, d: a + 3 }), [
      numberStep(ref('askMissing'), a + 2),
    ]);
  }
  if (tier === 2) {
    const a = rng() < 0.05 ? 1000 : randInt(rng, 103, 999);
    const marks = [a, a - 1, a - 2, a - 3];
    return numberItem(
      skillId,
      2,
      ref('sequence', { a, b: a - 1, d: a - 3 }),
      [numberStep(ref('askMissing'), a - 2)],
      numberLineScene(marks, [2], -1),
    );
  }
  const s = pick(rng, [1, -1] as const);
  const a = s === 1 ? randInt(rng, 100, 997) : randInt(rng, 103, 999);
  const marks = [a, a + s, a + 2 * s, a + 3 * s];
  return numberItem(
    skillId,
    3,
    ref('sequenceTwoGaps', { a, c: a + 2 * s }),
    [
      numberStep(ref('askMissingLabel', { label: 'A' }), a + s),
      numberStep(ref('askMissingLabel', { label: 'B' }), a + 3 * s),
    ],
    numberLineScene(marks, [1, 3], s),
  );
};
