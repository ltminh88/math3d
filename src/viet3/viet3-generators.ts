// One question of a grade-3 Vietnamese stage that asks about words and sentences. A reading stage
// has none: its questions belong to a text (reading-run.ts).
import { pick, type Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { matchOpposites, oppositeInBlank, oppositeOf, oppositesInSentence } from './opposite-forms';
import { endMark, orderSentence, sentenceKind, whichSentence, wrongMark } from './sentence-forms';
import { fillLetters, rightSentence, rightSpelling, wrongSpelling } from './spelling-forms';
import { makeViet3Item, type Viet3Item, type Viet3Question } from './viet3-item';
import { oddWord, sortWords, twoInSentence, wordInSentence, wordKind } from './word-kind-forms';

type Form = (rng: Rng) => Viet3Question;

/** The ways a stage asks: first those of the first step, then those of the two after it. */
const FORMS: Readonly<Record<number, readonly [first: readonly Form[], later: readonly Form[]]>> = {
  2: [
    [wordKind, wordInSentence, sortWords],
    [oddWord, twoInSentence],
  ],
  3: [
    [sentenceKind, endMark],
    [orderSentence, whichSentence, wrongMark],
  ],
  4: [
    [rightSpelling, wrongSpelling],
    [fillLetters, rightSentence],
  ],
  6: [
    [matchOpposites, oppositeOf],
    [oppositeInBlank, oppositesInSentence],
  ],
};

/** Pure and deterministic for a seeded `rng`; throws for a stage without such questions. */
export function viet3ItemForStage(stage: number, rng: Rng, tier: SkillTier): Viet3Item {
  const forms = FORMS[stage]?.[tier === 1 ? 0 : 1];
  if (!forms) throw new Error(`viet 3: stage ${stage} has no questions of its own`);
  return makeViet3Item(stage, tier, pick(rng, forms)(rng));
}
