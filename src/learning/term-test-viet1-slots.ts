// Grade-1 Vietnamese term-test slots: ten fixed areas over stages 1-12 and
// the stage-17 story, five tier-1 questions, three tier-2 and two tier-3.
// Each Vietnamese stage is one skill, so a slot pool names stage skills; the
// pools never overlap, so one test never repeats a skill. A stage skill
// draws several question kinds, so each slot also names the kinds it
// accepts — the run redraws a question whose kind is not listed. Pure data;
// display words live with the test strings.
import { grade1StageOpen } from '../grade1/grade1-stage-rule';
import { VIET1_BLOCKS } from '../levels/viet1/viet1-stages';
import { vietStageReady } from '../viet1/viet1-readiness';
import type { TermTestSlot } from './term-test-plan';

/** One Vietnamese term-test slot: a term-test slot plus the question kinds
 * it accepts, read from the drawn item's first ask. */
export interface Viet1TermTestSlot extends TermTestSlot {
  readonly kinds: readonly string[];
}

export const VIET1_TERM_TEST_SLOTS: readonly Viet1TermTestSlot[] = Object.freeze([
  {
    area: 'reading-words',
    tier: 1,
    pool: ['viet1-stage1', 'viet1-stage2', 'viet1-stage4'],
    kinds: ['picture-word', 'word-picture', 'listen-picture', 'true-false'],
  },
  {
    area: 'listen-and-read',
    tier: 1,
    pool: ['viet1-stage5'],
    kinds: ['listen-word', 'picture-word', 'word-picture'],
  },
  {
    area: 'rhymes-and-pictures',
    tier: 1,
    pool: ['viet1-stage6'],
    kinds: ['match', 'picture-word', 'word-picture'],
  },
  {
    area: 'matching-sentences',
    tier: 1,
    pool: ['viet1-stage9'],
    kinds: ['match-sentence'],
  },
  {
    area: 'reading-a-story',
    tier: 1,
    pool: ['viet1-stage17'],
    kinds: ['passage-question', 'passage-picture'],
  },
  {
    area: 'spelling-and-tones',
    tier: 2,
    pool: ['viet1-stage3'],
    kinds: ['fix-spelling', 'picture-word-tone'],
  },
  {
    area: 'rhymes-and-sentences',
    tier: 2,
    pool: ['viet1-stage11'],
    kinds: ['fill-rhyme', 'fix-sentence'],
  },
  { area: 'sentence-order', tier: 2, pool: ['viet1-stage10'], kinds: ['order'] },
  {
    area: 'rhymes-with-ending-sounds',
    tier: 3,
    pool: ['viet1-stage7', 'viet1-stage8'],
    kinds: ['fill-last', 'fix-final', 'split', 'true-false', 'fill-rhyme', 'find-rhyme'],
  },
  {
    area: 'hard-rhymes-and-sentences',
    tier: 3,
    pool: ['viet1-stage12'],
    kinds: ['sentence-picture', 'split', 'find-rhyme', 'order'],
  },
]);

/**
 * The stage a missed Vietnamese skill reviews in: the stage in its own
 * code, stepping back to the nearest open stage before it in the same
 * block while it is still locked for this child. The first stage of a
 * block is always open, so there is always a target, and the returned
 * number is the stage the button really opens. Throws for a skill that
 * is not a Vietnamese stage, which no pooled skill is.
 */
export function reviewStageOfViet(skillId: string, stageStars: readonly number[]): number {
  const match = /^viet1-stage(\d+)$/.exec(skillId);
  const target = match ? Number(match[1]) : Number.NaN;
  const block = VIET1_BLOCKS.find(({ from, to }) => target >= from && target <= to);
  if (!block) throw new Error(`reviewStageOfViet: no stage teaches ${skillId}`);
  for (let stage = target; stage > block.from; stage--)
    if (grade1StageOpen(stage, stageStars, vietStageReady, block.from)) return stage;
  return block.from;
}
