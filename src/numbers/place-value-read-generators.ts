// KNTT B1 / B45 / B59: reading and writing numbers to 1 000 / 10 000 / 100 000 — words →
// digits (number pad) or digits → words (MCQ). Tiers raise the traps (zero digits, the
// 999/1000 edge, the tricky "mốt / tư / lăm" readings), never the size.
// Split from place-value-generators.ts (Math plan Phase 7), seed-equal.
import { pick, type Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { numberStep, ref } from '../reasoning/reasoning-distractors';
import { numberToVietnameseWords } from './number-words-vi';
import { numberItem, taggedDistractors, wordsChoiceStep } from './numbers-distractors';
import { RANGE_1000, RANGE_10000, RANGE_100000 } from './numbers-ranges';
import { kindFor, pickNumber } from './place-value-generators';

/** Read-write for one range: words → digits (number pad) or digits → words (MCQ). */
const makeReadWrite =
  (skillId: string, digits: 3 | 4 | 5, range: number, edge: number) =>
  (rng: Rng, tier: SkillTier): PracticeItem => {
    let n = pickNumber(rng, digits, kindFor(tier));
    if (tier === 3 && rng() < 0.05) n = edge;
    if (pick(rng, ['readWords', 'writeWords']) === 'readWords')
      return numberItem(skillId, tier, ref('readWords', { words: numberToVietnameseWords(n) }), [
        numberStep(ref('askWrite'), n),
      ]);
    return numberItem(skillId, tier, ref('writeWords', { n }), [
      wordsChoiceStep(rng, ref('askReading'), n, taggedDistractors(n, range), range),
    ]);
  };

export const numReadWrite1000 = makeReadWrite('num-read-write-1000', 3, RANGE_1000, 1000);
export const numReadWrite10000 = makeReadWrite('num-read-write-10000', 4, RANGE_10000, 10000);
export const numReadWrite100000 = makeReadWrite('num-read-write-100000', 5, RANGE_100000, 100000);
