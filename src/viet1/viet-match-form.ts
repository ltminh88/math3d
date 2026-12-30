// The matching question: three cards on the left to join to three pictures on the right.
// Stage 2 joins a word to its picture; stage 6 joins a rhyme to a picture whose word
// carries it. Only emoji pictures stand on the right. Every picture, by every name it
// can be called, fits exactly one card on the left — a card that is another name of the
// picture, reads aloud the same as a name, or lies whole inside a name (or holds one)
// would fit it too, so such a set is never dealt. At least two of the three cards are
// near each other, so the child must read them and not match by elimination alone.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { isBlockedSyllable } from './blocked-syllables';
import { STAGE_SOUNDS } from './stage-sounds';
import { joinSyllable } from './syllable';
import { pictured, single } from './viet-forms';
import { nameableAlone } from './viet-hard-pictures';
import { makeVietItem, type VietItem } from './viet-item';
import { headOf, liesInside, nearWords, shuffled, soundAlike } from './viet-pick';
import { rhymesReadAlike } from './viet-rhyme-groups';
import { type VietWord, wordsUpTo } from './words';

const hint = (key: string): PromptRef => ({ key });

/** A card fits a picture when it is a name of it, or would be taken for one. */
function fits(card: string, entry: VietWord): boolean {
  return [entry.word, ...(entry.alsoCalled ?? [])].some(
    (name) =>
      name === card || soundAlike(name, card) || liesInside(card, name) || liesInside(name, card),
  );
}

/** Three entries whose pictures each fit exactly their own card, two cards near. */
function pickThree(
  rng: Rng,
  pool: readonly VietWord[],
  cardOf: (entry: VietWord) => string,
  cardFits: (card: string, entry: VietWord) => boolean = fits,
  cardsAlike: (a: string, b: string) => boolean = () => false,
): VietWord[] {
  for (let tries = 0; tries < 200; tries++) {
    const chosen: VietWord[] = [];
    for (const entry of shuffled(rng, pool)) {
      if (chosen.length >= 3) break;
      if (chosen.some((one) => one.picture === entry.picture)) continue;
      if (chosen.some((one) => cardOf(one) === cardOf(entry))) continue;
      if (chosen.some((one) => cardsAlike(cardOf(one), cardOf(entry)))) continue;
      const cards = [...chosen.map(cardOf), cardOf(entry)];
      const entries = [...chosen, entry];
      const eachFitsOne = entries.every(
        (one, at) =>
          cards.filter((card) => cardFits(card, one)).length === 1 &&
          cardFits(cards[at] as string, one),
      );
      if (eachFitsOne) chosen.push(entry);
    }
    if (chosen.length < 3) continue;
    const cards = chosen.map(cardOf);
    const nearPair = cards.some((card, at) =>
      cards.some((other, i) => i > at && nearWords(card, other)),
    );
    if (nearPair) return chosen;
  }
  throw new Error('viet match: no three pictures fit one card each');
}

function matchItem(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  pool: readonly VietWord[],
  cardOf: (entry: VietWord) => string,
  storyKey: string,
  cardFits?: (card: string, entry: VietWord) => boolean,
  firstHint = 'hintMatch',
  cardsAlike?: (a: string, b: string) => boolean,
): VietItem {
  const chosen = pickThree(rng, pool, cardOf, cardFits, cardsAlike);
  const cards = chosen.map(cardOf);
  let right = shuffled(rng, chosen);
  for (let tries = 0; tries < 10 && right.every((entry, at) => entry === chosen[at]); tries++)
    right = shuffled(rng, chosen);
  return makeVietItem(
    stage,
    tier,
    'match',
    cards.join(' '),
    // What only stands on the cards is in the story params, printed or not.
    { key: storyKey, params: { words: cards.join(', ') } },
    [
      {
        kind: 'match',
        prompt: { key: '' },
        left: cards.map((word) => ({ key: 'word', params: { word } })),
        right: right.map((entry) => ({
          label: { key: 'picture', params: { picture: entry.picture as string } },
        })),
        pairs: chosen.map((entry) => right.indexOf(entry)),
      },
    ],
    [hint(firstHint), hint('hintPicture')],
  );
}

/** Stage 2, tier 1: join each word to its picture. */
export function matchWordPicture(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const pool = pictured(single(wordsUpTo(stage))).filter(
    (entry) => !entry.picture?.startsWith('svg:'),
  );
  return matchItem(rng, stage, tier, pool, (entry) => entry.word, 'matchWordPicture');
}

/** Stage 6, tiers 1 and 3: join each rhyme (with its tone) to a picture whose word
 * carries it. Mostly the stage's new rhymes; only emoji pictures stand on the right. */
export function matchRhymePicture(rng: Rng, stage: number, tier: SkillTier): VietItem {
  const cardOf = (entry: VietWord): string => {
    const head = headOf(entry.word) as NonNullable<ReturnType<typeof headOf>>;
    return joinSyllable('', head.rhyme, head.tone);
  };
  // The card shows the rhyme alone: it must be a syllable a child may meet by itself, and
  // since nothing gives the word, the picture must be one a child can name.
  const pool = pictured(single(wordsUpTo(stage))).filter(
    (entry) =>
      !entry.picture?.startsWith('svg:') &&
      nameableAlone(entry.word) &&
      !isBlockedSyllable(cardOf(entry)),
  );
  const freshRhymes = new Set(STAGE_SOUNDS[stage - 1]?.rhymes ?? []);
  const fresh = pool.filter((entry) => freshRhymes.has(headOf(entry.word)?.rhyme ?? ''));
  const from = fresh.length >= 3 && rng() < 0.8 ? fresh : pool;
  // A rhyme card fits a picture when a name of it carries exactly that rhyme and tone.
  const rhymeFits = (card: string, entry: VietWord): boolean =>
    [entry.word, ...(entry.alsoCalled ?? [])].some((name) =>
      name.split(' ').some((syllable) => {
        const head = headOf(syllable);
        return head !== undefined && joinSyllable('', head.rhyme, head.tone) === card;
      }),
    );
  return matchItem(
    rng,
    stage,
    tier,
    from,
    cardOf,
    'matchRhymePicture',
    rhymeFits,
    'hintMatchRhyme',
    (a, b) => soundAlike(a, b) || rhymesReadAlike(headOf(a)?.rhyme ?? a, headOf(b)?.rhyme ?? b),
  );
}
