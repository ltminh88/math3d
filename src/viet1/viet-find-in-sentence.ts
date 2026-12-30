// Find the syllable with a rhyme of stages 9–12 inside a nature sentence (stage 18):
// the rhyme stands in exactly one syllable of the sentence, and the two wrong buttons
// are other syllables of the same sentence, preferring rhymes that share a letter with
// the rhyme asked about. The sentence table comes in as a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { rhymesOfStages } from './learning-order';
import type { LongPassage } from './long-passage';
import type { NatureSentence } from './nature-sentence';
import { choiceStep, wordOption } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { firstSentence, passageText } from './viet-passage-forms';
import { headOf, pick, shuffled } from './viet-pick';
import { sentenceText } from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

export const rhymesOf9To12 = (): ReadonlySet<string> => rhymesOfStages(9, 12);

/** A syllable with no first sound is the very rhyme asked about, printed and read
 * out: it is never the answer. */
const isBareRhyme = (syllable: string): boolean => headOf(syllable.toLowerCase())?.initial === '';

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
    if (isBareRhyme(syllable)) return;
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

/** Proper names never asked about and never a wrong button, even sentence-first. */
const NAMES = new Set(['nam', 'hà', 'lan', 'bình', 'chi', 'tú']);
/** The command's own words: the speaker reads them out, so none of them is ever the answer. */
const IN_THE_COMMAND = new Set(['tìm', 'tiếng', 'có', 'vần', 'trong', 'bài']);
const RHYMES_5_TO_12 = rhymesOfStages(5, 12);

interface PassageAsked {
  readonly passage: LongPassage;
  readonly syllable: string;
  readonly rhyme: string;
  readonly wrong: readonly string[];
}

/** The syllables of a text as buttons: no punctuation, written small. */
const passageSyllables = (passage: LongPassage): string[] =>
  passageText(passage)
    .replace(/[.,!?;:]/g, '')
    .toLowerCase()
    .split(' ')
    .filter(Boolean);

/** What a text can be asked about: its hard rhymes, or the easier ones where it has none. */
function passageAskedOf(passage: LongPassage): PassageAsked[] {
  const syllables = passageSyllables(passage);
  const rhymes = syllables.map((one) => headOf(one)?.rhyme ?? '');
  const out: PassageAsked[] = [];
  [...new Set(syllables)].forEach((syllable) => {
    if (NAMES.has(syllable) || IN_THE_COMMAND.has(syllable) || isBareRhyme(syllable)) return;
    const rhyme = headOf(syllable)?.rhyme ?? '';
    if (!RHYMES_5_TO_12.has(rhyme)) return;
    // Exactly one different syllable of the text carries the rhyme.
    const carrying = [...new Set(syllables.filter((_one, at) => rhymes[at] === rhyme))];
    if (carrying.length !== 1) return;
    const wrong = [...new Set(syllables)].filter(
      (one) => one !== syllable && !NAMES.has(one) && headOf(one)?.rhyme !== rhyme,
    );
    if (wrong.length >= 2) out.push({ passage, syllable, rhyme, wrong });
  });
  const hard = out.filter((one) => rhymesOf9To12().has(one.rhyme));
  return hard.length ? hard : out;
}

const POOL_CACHE = new WeakMap<readonly LongPassage[], PassageAsked[][]>();

/** What a table's texts can be asked about, remembered: it is read for every question. */
function passagePool(table: readonly LongPassage[]): PassageAsked[][] {
  let pool = POOL_CACHE.get(table);
  if (!pool) {
    pool = table.map(passageAskedOf).filter((rows) => rows.length);
    POOL_CACHE.set(table, pool);
  }
  return pool;
}

/** A passage of the table can be asked about in this form. */
export const findInPassageUsable = (table: readonly LongPassage[]): boolean =>
  passagePool(table).length > 0;

export function findInPassage(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly LongPassage[],
): VietItem {
  const pool = passagePool(table);
  if (!pool.length) throw new Error('viet find-in-passage: no passage to ask about');
  // The text first, then its rhyme: a text with many rhymes would come ten times as often.
  const asked = pick(rng, pick(rng, pool));
  const sharesLetter = (one: string): boolean =>
    [...(headOf(one)?.rhyme ?? '')].some((letter) => asked.rhyme.includes(letter));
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
    'find-in-passage',
    firstSentence(asked.passage),
    {
      key: 'findInPassage',
      params: {
        rhyme: asked.rhyme,
        passage: passageText(asked.passage),
        words: buttons.join(', '),
      },
    },
    choiceStep(
      rng,
      wordOption(asked.syllable, true),
      wrong.map((one) => wordOption(one, false)),
      asked.syllable,
    ),
    [hint('hintRead'), hint('hintFindRhymeWord')],
  );
}
