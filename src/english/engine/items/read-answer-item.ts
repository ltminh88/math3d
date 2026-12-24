// read-and-answer generator (expansion Phase 3B, pure): one of the unit's Look
// reading texts plus one of its two questions. Two forms, drawn by rng:
// - 'wh': the question as written ("What color is the bag?"), its own
//   choices shuffled.
// - 'yes-no': a yes/no question derived from the Wh question and its own
//   answer/wrong choices ("Is the bag red?" / "Is the bag blue?"), with
//   choices ['Yes', 'No'] shuffled. The bank holds no yes/no questions of
//   its own, so the derivation IS the form — and it only uses words from the
//   question and its own choices, so nothing is invented. Two grammar rules
//   the derivation needs: a plural word takes Are, not Is ("Are the apples
//   white?"), and sports and liked foods take no 'the' ("Do I like soccer?",
//   "Do I like bread?", but "Do I like the ball?"). Every one of the 48
//   reading questions derives — the test pins each Yes/No pair by hand.
// R271: a "No" is only asked when the text states the opposite — a color, a
// place, a count, or an explicit "don't like". Anything else only asks about
// what the text says ("Are the eggs good?" is never a No: the text never says
// the eggs are not good). "Does baby have…" takes 'the' ("Does the baby…").
// A review or daily round has no U number in the title: the unit is drawn
// by rng (R238 accepts this for review draws).
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { lookReadingTextsForUnit } from '../../content/look/look-reading-texts';
import { isWorkbookLikeUnit, lookWbReadings } from '../../content/look-wb/look-wb-item-rules';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

const UNIT_NO = /U(\d+)/;

/** Words that never take 'the' here: sports and games, and foods liked in general. */
const SPORTS = ['soccer', 'basketball', 'games'];
const NO_THE = new Set([...SPORTS, 'fish', 'bread', 'eggs', 'apples', 'milk', 'juice', 'rice']);

/** Family words that stand as names in a question, so they take a capital ("Does Mom have…"). */
const FAMILY_NAMES = new Set(['mom', 'dad', 'grandma', 'grandpa']);
const asSubject = (word: string): string =>
  FAMILY_NAMES.has(word) ? word.charAt(0).toUpperCase() + word.slice(1) : word;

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
    return `Is ${asSubject(word)} a ${match[1]}?`;
  }
  match = /^Who has a (.+)\?$/.exec(prompt);
  if (match) {
    // 'baby' takes 'the' ("Does the baby have…"); Mom and Dad are names.
    return `Does ${word === 'baby' ? 'the baby' : asSubject(word)} have a ${match[1]}?`;
  }
  match = /^How many (.+) do I have\?$/.exec(prompt);
  if (match) {
    return `Do I have ${word} ${match[1]}?`;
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

/**
 * Whether a "No" about `word` is valid for `prompt` given the text `lines`
 * (R271): only when the text states the opposite. A color, a place and a
 * count are exclusive — the text stating the answer rules the other choices
 * out. "Do I like …?" is a No only when the text says "I don't like" that
 * word. Every other shape only ever asks Yes.
 */
export function noIsValid(
  prompt: string,
  word: string,
  answer: string,
  lines: readonly string[],
): boolean {
  let match: RegExpExecArray | null;
  match = /^What color is the (.+)\?$/.exec(prompt);
  if (match) {
    const subject = (match[1] as string).toLowerCase();
    return lines.some((line) => {
      const l = line.toLowerCase().replace(/[.!?]$/, '');
      if (l.includes(`${subject} is ${answer}`)) return true;
      // The colour may be stated through a pronoun: 'This is my bag.' +
      // 'It is red.' — the subject is introduced in another line.
      if (l === `it is ${answer}` || l === `she is ${answer}` || l === `he is ${answer}`) {
        return lines.some((other) => other.toLowerCase().includes(subject));
      }
      return false;
    });
  }
  match = /^Where is the (.+)\?$/.exec(prompt);
  if (match) {
    const subject = (match[1] as string).toLowerCase();
    return lines.some((line) => {
      const lower = line.toLowerCase();
      return (
        lower.includes(subject) &&
        [`in the ${answer}`, `on the ${answer}`, `under the ${answer}`, `near the ${answer}`].some(
          (place) => lower.includes(place),
        )
      );
    });
  }
  match = /^How many (.+) do I have\?$/.exec(prompt);
  if (match) {
    return lines.some((line) => line.includes(`${answer} ${match[1] as string}`));
  }
  if (/^What do I like\?$/.test(prompt)) {
    return lines.some((line) => line.includes(`don't like ${word}`));
  }
  return false;
}

/** A workbook reading: the question as written, from a text the stage has the words for. */
function workbookReadItem(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): EnglishItem {
  const readings = lookWbReadings(unit);
  if (readings.length === 0) throw new Error(`read-and-answer: no reading for stage ${unit.stage}`);
  const { lines, question } = pick(rng, readings);
  return {
    kind: 'read-and-answer',
    skillId,
    source: 'own',
    text: lines,
    question: question.prompt,
    choices: shuffle(rng, [...question.choices]),
    answer: question.answer,
  };
}

export function readAnswerItem(
  skillId: EnglishSkillId,
  _tier: SkillTier,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  if (isWorkbookLikeUnit(unit)) return workbookReadItem(skillId, unit, rng);
  const match = UNIT_NO.exec(unit.title);
  const unitNo = match ? Number(match[1]) : 1 + Math.floor(rng() * 12);
  const texts = lookReadingTextsForUnit(unitNo);
  if (texts.length === 0) {
    throw new Error(`read-and-answer: no reading text for unit ${unitNo}`);
  }
  const text = pick(rng, texts);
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
  const wrongPool = question.choices.filter((c) => c !== question.answer);
  // "Who is a teacher?" answers are pronouns: the No subject must be he/she,
  // never 'they' — "Is they a teacher?" is ungrammatical.
  const wrongWords = /^Who is a /.test(question.prompt)
    ? wrongPool.filter((c) => c === 'he' || c === 'she')
    : wrongPool;
  // R271: a "No" is only asked when the text states the opposite; a wrong
  // word with no explicit opposite never becomes a No question.
  const noWords = wrongWords.filter((w) =>
    noIsValid(question.prompt, w, question.answer, text.lines),
  );
  const isYes = noWords.length === 0 || rng() < 0.5;
  const word = isYes ? question.answer : pick(rng, noWords);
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
