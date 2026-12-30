// The rhyme cards of stage 6 stand alone, without their first sound and without the word:
// each must be a syllable a child may meet, and each picture one a child names by itself.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { isBlockedSyllable } from './blocked-syllables';
import { nameableAlone } from './viet-hard-pictures';
import { matchRhymePicture } from './viet-match-form';
import { renderVietPrompt } from './viet-strings';
import { wordsUpTo } from './words';

/** The cards and the pictures of one question that joins rhymes to pictures. */
function cardsAndPictures(seed: number, tier: 1 | 3): { cards: string[]; pictures: string[] } {
  const step = matchRhymePicture(mulberry32(seed), 6, tier).steps[0];
  if (step?.kind !== 'match') throw new Error(`${tier}:${seed} is no matching question`);
  return {
    cards: step.left.map((card) => renderVietPrompt(card)),
    pictures: step.right.map((option) => renderVietPrompt(option.label)),
  };
}

describe('the rhyme cards of the matching question', () => {
  it('stand alone as syllables the block list lets through', () => {
    for (const tier of [1, 3] as const)
      for (let seed = 0; seed < 6000; seed++)
        for (const card of cardsAndPictures(seed, tier).cards)
          expect(isBlockedSyllable(card), `tier ${tier}, seed ${seed}`).toBe(false);
  });

  it('join only pictures a child can name without being given the word', () => {
    for (const tier of [1, 3] as const)
      for (let seed = 0; seed < 6000; seed++)
        for (const picture of cardsAndPictures(seed, tier).pictures) {
          const words = wordsUpTo(6).filter((entry) => entry.picture === picture);
          expect(
            words.some((entry) => nameableAlone(entry.word)),
            `tier ${tier}, seed ${seed}: ${picture}`,
          ).toBe(true);
        }
  });
});
