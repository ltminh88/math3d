// Right or wrong to do (stage 16): one deed sentence stands on the card, printed as
// in a book, and the child judges it. Half the statements are right; of the right
// ones, those carrying "không" are favoured, so a sentence with "không" is not
// always the wrong thing. The scene stands when the sentence has one.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { DeedSentence } from './theme-sentence';
import { makeVietItem, type VietItem } from './viet-item';
import { pick } from './viet-pick';
import { printedSentence, sentenceText } from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

export function deedTrueFalse(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly DeedSentence[],
): VietItem {
  const right = rng() < 0.5;
  const pool = table.filter((one) => one.good === right);
  const withKhong = pool.filter((one) => one.cards.includes('không'));
  const statement =
    right && withKhong.length && rng() < 0.5 ? pick(rng, withKhong) : pick(rng, pool);
  return makeVietItem(
    stage,
    tier,
    'deed-true-false',
    sentenceText(statement),
    { key: 'deedTrueFalse', params: { words: sentenceText(statement) } },
    [
      {
        kind: 'verdict',
        prompt: { key: '' },
        statement: printedSentence(statement),
        answer: right,
      },
    ],
    [hint('hintDeed'), hint('hintDeedThink')],
    { pictures: statement.pictures },
  );
}
