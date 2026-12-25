// listen-choose-sentence generator (expansion Phase 3B, pure): hear a
// sentence, pick it from 2–3 written ones. The sentence comes from the
// stage's own bank — a CEC letter sentence ("The cat likes cake"), a CEC
// review sentence ("How many cats") at a review stage, or a Look pattern
// sentence ("It's a pen", "Is it a pen?") — and each distractor differs from
// it in exactly one word, so the child must hear the whole sentence, not
// just one word.
//
// Two distractor forms, both one word:
// - 'noun': the last word swaps with another last word from the same bank.
//   'free' banks (CEC: plural/mass nouns after likes/like; U8: bare verbs
//   after can/can't; U9: colours after is/are) take any last word; the other
//   banks take only a last word from a sentence sharing the prefix (so "It's
//   a pen" never becomes "It's a eraser", and "It's in the kitchen" never
//   becomes "It's on the kitchen"); U12 "We're at/in the …" additionally
//   allows the place table ('park' fits 'at' and 'in', 'beach' only 'at').
// - 'verb-colour': a non-last word swaps — likes→has, like→have, He's↔She's,
//   he↔she, and can↔can't in declarative sentences only (never in a question
//   bank, where "Can't a duck swim?" would read as a trick question).
// A sentence that can build no distractor ("It's an eraser" — the only 'an'
// sentence in U1; "There are shops") is skipped, never forced: the generator
// draws only among usable sentences, so it never throws for a thin bank.
// U12 "Từ mới" has five usable sentences, each with a single sibling, so it
// yields 2 choices at every tier — the bank is thin there, not the generator.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';
import { listenUsableSentences, sentenceBank } from './listen-sentence-banks';
import { distractorOptions } from './listen-sentence-distractors';

/**
 * R283/R284: punctuate a sentence by its own first word, not by its bank —
 * the CEC review bank mixes questions ("How many cats") and statements
 * ("I am happy"), and a bank-level flag punctuated the questions wrong
 * ("How many cats."). The opener list covers every question sentence in
 * every bank today (pinned by the table test in item-generators.test.ts)
 * plus the near-miss openers the reviewer listed (Has/Have/Where/Who/Did/
 * Will) so a new bank cannot repeat the mistake. Note "Where's" is its own
 * token: "Where is …" matches 'Where', "Where's …" matches "Where's".
 */
const QUESTION_OPENERS = new Set([
  'How',
  'What',
  'Is',
  'Are',
  'Do',
  'Does',
  'Can',
  'Has',
  'Have',
  'Where',
  "Where's",
  'Who',
  'Did',
  'Will',
]);

export function punctuateSentence(text: string): string {
  return QUESTION_OPENERS.has(text.split(' ')[0] as string) ? `${text}?` : `${text}.`;
}

export function listenSentenceItem(
  skillId: EnglishSkillId,
  tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  const { fixedWords, bank, mode, isQuestionBank } = sentenceBank(skillId, unit, rng);
  // Tier 1: 2 choices; tier 2–3: 3 choices — unless the sentence can only
  // build one distractor (U12 "Từ mới"), when it stays at 2 choices.
  const needed = tier <= 1 ? 1 : 2;
  const usable = listenUsableSentences(bank, mode, isQuestionBank);
  if (usable.length === 0) {
    throw new Error(
      `listen-choose-sentence: no usable sentence for ${skillId} in stage ${unit.stage}`,
    );
  }
  const words = fixedWords ?? pick(rng, usable);
  const options = shuffle(
    rng,
    distractorOptions(words as readonly string[], bank, mode, isQuestionBank),
  );
  const distractors: string[] = [];
  for (const option of options) {
    if (distractors.length >= needed) break;
    if (!distractors.includes(option.text)) distractors.push(option.text);
  }
  const sentence = (words as readonly string[]).join(' ');
  // R271 nit: the choices show with punctuation — a question ends with '?',
  // a statement with '.' (punctuateSentence, R283/R284).
  return {
    kind: 'listen-choose-sentence',
    skillId,
    source: 'own',
    sentence: punctuateSentence(sentence),
    choices: shuffle(rng, [punctuateSentence(sentence), ...distractors.map(punctuateSentence)]),
  };
}
