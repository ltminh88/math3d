// read-and-answer generator (expansion Phase 3B, pure): one Look reading
// text plus one of its two questions. Two forms, drawn by rng:
// - 'wh': the question as written ("What color is the bag?"), its own
//   choices shuffled.
// - 'yes-no': a yes/no question derived from the Wh question and its own
//   answer/wrong choices ("Is the bag red?" / "Is the bag blue?"), with
//   choices ['Yes', 'No'] shuffled. The bank holds no yes/no questions of
//   its own, so the derivation IS the form — and it only uses words from the
//   question and its own choices, so nothing is invented. Two grammar rules
//   the derivation needs: a plural word takes Are, not Is ("Are the apples
//   white?", "Are the hands big?"), and sports take no 'the' ("Do I like
//   soccer?", but "Do I like the ball?"). Every one of the 24 reading
//   questions derives — the test pins each Yes/No pair by hand.
// A review or daily round has no U number in the title: the unit is drawn
// by rng (R238 accepts this for review draws).
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { LOOK_READING_TEXTS } from '../../content/look/look-reading-texts';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

const UNIT_NO = /U(\d+)/;

/** Words that never take 'the' (sports and games). */
const NO_THE = new Set(['soccer', 'basketball', 'games']);

/** A plural word in this bank ends in 's' (hands, apples, eggs). */
const isPlural = (word: string): boolean => word.endsWith('s');

/**
 * Turn a reading question into a yes/no question about `word` (the answer
 * for a Yes, a wrong choice for a No). Throws for a prompt shape the table
 * does not know, so a new question fails loudly instead of reading wrong.
 */
export function yesNoQuestion(prompt: string, word: string): string {
  let match: RegExpExecArray | null;
  match = /^What color is the (.+)\?$/.exec(prompt);
  if (match) {
    return `Is the ${match[1]} ${word}?`;
  }
  if (/^What do I like\?$/.test(prompt)) {
    return `Do I like ${NO_THE.has(word) ? word : `the ${word}`}?`;
  }
  match = /^Who is a (.+)\?$/.exec(prompt);
  if (match) {
    return `Is ${word} a ${match[1]}?`;
  }
  match = /^Who has a (.+)\?$/.exec(prompt);
  if (match) {
    return `Does ${word} have a ${match[1]}?`;
  }
  match = /^How many (.+) do I have\?$/.exec(prompt);
  if (match) {
    return `Do I have ${word} ${match[1]}?`;
  }
  match = /^What are (.+)\?$/.exec(prompt);
  if (match) {
    return `${isPlural(word) ? 'Are' : 'Is'} the ${word} ${match[1]}?`;
  }
  match = /^Where is the (.+)\?$/.exec(prompt);
  if (match) {
    return `Is the ${match[1]} in the ${word}?`;
  }
  match = /^What can the (.+) do\?$/.exec(prompt);
  if (match) {
    return `Can the ${match[1]} ${word}?`;
  }
  if (/^What do I play\?$/.test(prompt)) {
    return `Do I play ${word}?`;
  }
  match = /^What is (.+)\?$/.exec(prompt);
  if (match) {
    return `${isPlural(word) ? 'Are' : 'Is'} the ${word} ${match[1]}?`;
  }
  throw new Error(`yesNoQuestion: no yes/no pattern for "${prompt}"`);
}

export function readAnswerItem(
  skillId: EnglishSkillId,
  _tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  const match = UNIT_NO.exec(unit.title);
  const unitNo = match ? Number(match[1]) : 1 + Math.floor(rng() * 12);
  const text = LOOK_READING_TEXTS[unitNo - 1];
  if (!text) {
    throw new Error(`read-and-answer: no reading text for unit ${unitNo}`);
  }
  const question = pick(rng, text.questions);
  if (rng() < 0.5) {
    return {
      kind: 'read-and-answer',
      skillId,
      source: 'own',
      text: text.lines,
      question: question.prompt,
      choices: shuffle(rng, [...question.choices]),
      answer: question.answer,
    };
  }
  const isYes = rng() < 0.5;
  const wrongPool = question.choices.filter((c) => c !== question.answer);
  // "Who is a teacher?" answers are pronouns: the No subject must be he/she,
  // never 'they' — "Is they a teacher?" is ungrammatical.
  const wrongWords = /^Who is a /.test(question.prompt)
    ? wrongPool.filter((c) => c === 'he' || c === 'she')
    : wrongPool;
  const word = isYes ? question.answer : pick(rng, wrongWords);
  return {
    kind: 'read-and-answer',
    skillId,
    source: 'own',
    text: text.lines,
    question: yesNoQuestion(question.prompt, word),
    choices: shuffle(rng, ['Yes', 'No']),
    answer: isYes ? 'Yes' : 'No',
  };
}
