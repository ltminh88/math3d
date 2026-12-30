// Find the syllable with a rhyme of stages 9–12 inside a nature sentence (stage 18):
// the rhyme stands in exactly one syllable of the sentence, and the two wrong buttons
// are other syllables of the same sentence, preferring rhymes that share a letter with
// the rhyme asked about. The sentence table comes in as a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { rhymesOfStages } from './learning-order';
import type { NatureSentence } from './nature-sentence';
import { choiceStep, wordOption } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { headOf, pick, shuffled } from './viet-pick';
import { sentenceText } from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

export const rhymesOf9To12 = (): ReadonlySet<string> => rhymesOfStages(9, 12);

interface Asked {
  readonly sentence: NatureSentence;
  readonly syllable: string;
  readonly rhyme: string;
  readonly wrong: readonly string[];
}

const syllablesOf = (sentence: NatureSentence): string[] =>
  sentenceText(sentence).split(' ').filter(Boolean);

function askedOf(sentence: NatureSentence, fresh: ReadonlySet<string>): Asked[] {
  const syllables = syllablesOf(sentence);
  const rhymes = syllables.map((one) => headOf(one.toLowerCase())?.rhyme ?? '');
  const out: Asked[] = [];
  syllables.forEach((syllable, at) => {
    const rhyme = rhymes[at] as string;
    if (!fresh.has(rhyme) || rhymes.filter((one) => one === rhyme).length !== 1) return;
    const others = [...new Set(syllables.filter((one) => one !== syllable))].filter(
      (one) => headOf(one.toLowerCase())?.rhyme !== rhyme,
    );
    if (others.length < 2) return;
    out.push({ sentence, syllable, rhyme, wrong: others });
  });
  return out;
}

/** A sentence of the table can be asked about in this form. */
export const findInSentenceUsable = (table: readonly NatureSentence[]): boolean => {
  const fresh = rhymesOf9To12();
  return table.some((sentence) => askedOf(sentence, fresh).length > 0);
};

export function findInSentence(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly NatureSentence[],
): VietItem {
  const fresh = rhymesOf9To12();
  const pool = table.flatMap((sentence) => askedOf(sentence, fresh));
  if (!pool.length) throw new Error('viet find-in-sentence: no sentence to ask about');
  const asked = pick(rng, pool);
  const sharesLetter = (one: string): boolean => {
    const rhyme = headOf(one.toLowerCase())?.rhyme ?? '';
    return [...rhyme].some((letter) => asked.rhyme.includes(letter));
  };
  const near = shuffled(rng, asked.wrong.filter(sharesLetter));
  const far = shuffled(
    rng,
    asked.wrong.filter((one) => !sharesLetter(one)),
  );
  const wrong = [...near, ...far].slice(0, 2);
  const buttons = [asked.syllable, ...wrong];
  return makeVietItem(
    stage,
    tier,
    'find-in-sentence',
    sentenceText(asked.sentence),
    {
      key: 'findInSentence',
      params: {
        rhyme: asked.rhyme,
        sentence: sentenceText(asked.sentence),
        words: buttons.join(', '),
      },
    },
    choiceStep(
      rng,
      wordOption(asked.syllable, true),
      wrong.map((one) => wordOption(one, false)),
      asked.syllable,
    ),
    [hint('hintRead'), hint('hintFindRhyme')],
  );
}
