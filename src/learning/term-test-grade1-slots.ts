// Grade-1 term-test slots: ten fixed areas over blocks 1, 2 and 5 (numbers to
// 10, adding and taking away within 10, shapes and places), five tier-1
// questions, three tier-2 and two tier-3. Slots 9-10 draw from pools that
// overlap the earlier slots; the planner drops skills already drawn, so a
// test never repeats a skill. Pure data plus the review-stage lookup —
// display words live with the test strings.
import { grade1StageOpen } from '../grade1/grade1-stage-rule';
import { blockOfStage, GRADE1_STAGES } from '../grade1/grade1-stages';
import type { TermTestSlot } from './term-test-plan';

export const GRADE1_TERM_TEST_SLOTS: readonly TermTestSlot[] = Object.freeze([
  { area: 'counting', tier: 1, pool: ['g1-count-to-10', 'g1-count-to-5'] },
  { area: 'more-less', tier: 1, pool: ['g1-more-less', 'g1-signs', 'g1-greatest-least'] },
  { area: 'parts-and-sequence', tier: 1, pool: ['g1-how-many-and', 'g1-number-sequence'] },
  { area: 'add-10', tier: 1, pool: ['g1-join-groups', 'g1-add-within-10'] },
  { area: 'take-10', tier: 1, pool: ['g1-take-some-away', 'g1-take-within-10'] },
  { area: 'compare-sums', tier: 2, pool: ['g1-compare-sums', 'g1-match-sums', 'g1-two-signs'] },
  { area: 'flat-shapes', tier: 2, pool: ['g1-flat-shapes', 'g1-count-shapes'] },
  { area: 'solids-and-places', tier: 2, pool: ['g1-box-and-cube', 'g1-where-is-it'] },
  {
    area: 'picture-stories',
    tier: 3,
    pool: ['g1-picture-story', 'g1-join-groups', 'g1-take-some-away'],
  },
  {
    area: 'challenge',
    tier: 3,
    pool: [
      'g1-how-many-and',
      'g1-number-sequence',
      'g1-compare-sums',
      'g1-match-sums',
      'g1-add-within-10',
      'g1-take-within-10',
      'g1-two-signs',
    ],
  },
]);

/**
 * The stage a missed skill reviews in: the stage that teaches the skill
 * itself, never a slot representative. While that stage is still locked for
 * this child, step back to the nearest open stage before it in the same
 * block; the first stage of a block is always open, so there is always a
 * target, and the returned number is the stage the button really opens.
 * Throws for a skill no stage teaches, which no pooled skill is.
 */
export function reviewStageOf(skillId: string, stageStars: readonly number[]): number {
  const target = GRADE1_STAGES.find((one) => one.skills.includes(skillId))?.stage;
  if (target === undefined) throw new Error(`reviewStageOf: no stage teaches ${skillId}`);
  const from = blockOfStage(target)?.from ?? target;
  for (let stage = target; stage > from; stage--)
    if (grade1StageOpen(stage, stageStars)) return stage;
  return from;
}
