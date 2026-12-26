// Extra kinds by stage: the workbook's three kinds — case-pair,
// spell-letters, true-false — lent to CEC, the first three LOOK stages and
// LOOK "Từ mới" stages without new skill ids and without touching
// `kindsForSkill`. The planner takes this table as an option; without it a
// run plans exactly as before. A kind is only offered where the skill's own
// words can fill it (spell pool ≥ 3, true/false objects ≥ 2), so a thin
// skill simply keeps its old kinds and a lent round never scores another
// skill's word.

import { poolFor } from '../engine/items/item-shared';
import type {
  EnglishBookId,
  EnglishItemKind,
  EnglishSkillId,
  EnglishUnit,
  EnglishWord,
  ExtraKind,
} from '../english-types';
import {
  CEC_TRUE_FALSE_OBJECTS,
  extraLookAlike,
  TRUE_FALSE_COLOR_WORDS,
} from './extra-true-false-words';
import { phonicsInitialPool } from './look/look-phonics';
import { LOOK_SKILL_WORDS } from './look/look-units';
import { UNLIKE_CASES } from './look-wb/look-wb-case-pair';
import { TRUE_FALSE_OBJECT_WORDS } from './look-wb/look-wb-true-false-objects';

export type { ExtraKind };
export { extraLookAlike };

/** The item kind each extra kind is planned and generated as. */
export const EXTRA_KIND_ITEM_KIND: Readonly<Record<ExtraKind, EnglishItemKind>> = {
  'case-pair': 'case-pair',
  'spell-letters': 'order-words',
  'true-false': 'true-false',
};

export interface ExtraTrueFalseObject {
  readonly word: string;
  readonly plural: string;
  readonly picture: string;
}

/** Size words with an animal for a picture (🐘, 🐜): nothing in it to spell. */
const isShownByAnExample = (word: string): boolean => word === 'big' || word === 'small';

/**
 * The words the skill being scored may ask: the ones its other questions
 * draw from too. A review stage has two words skills, each with its own
 * letters. A LOOK pattern or phonics skill has no word list of its own and
 * lends nothing.
 */
function skillWords(
  bookId: EnglishBookId,
  skillId: EnglishSkillId,
  unit: EnglishUnit,
): readonly EnglishWord[] {
  return bookId === 'look' && !LOOK_SKILL_WORDS[skillId] ? [] : poolFor(skillId, unit);
}

/** The skill's own words by name, pictured ones only. */
function picturedWords(words: readonly EnglishWord[]): Map<string, string> {
  const out = new Map<string, string>();
  for (const w of words) if (w.picture) out.set(w.word, w.picture);
  return out;
}

/** True/false objects the skill itself has taught, with the stage's pictures. */
export function extraTrueFalseObjects(
  bookId: EnglishBookId,
  skillId: EnglishSkillId,
  unit: EnglishUnit,
): readonly ExtraTrueFalseObject[] {
  const pictured = picturedWords(skillWords(bookId, skillId, unit));
  const list = bookId === 'look' ? TRUE_FALSE_OBJECT_WORDS : CEC_TRUE_FALSE_OBJECTS;
  return list.flatMap((word) => {
    const picture = pictured.get(word);
    return picture ? [{ word, plural: `${word}s`, picture }] : [];
  });
}

/** True/false colours the skill itself has taught, with the stage's pictures. */
export function extraTrueFalseColors(
  bookId: EnglishBookId,
  skillId: EnglishSkillId,
  unit: EnglishUnit,
): readonly { readonly word: string; readonly picture: string }[] {
  const pictured = picturedWords(skillWords(bookId, skillId, unit));
  return TRUE_FALSE_COLOR_WORDS.flatMap((word) => {
    const picture = pictured.get(word);
    return picture ? [{ word, picture }] : [];
  });
}

/** Words a spell round may use: the skill's own 3–5-letter pictured words. */
export function extraSpellWords(
  bookId: EnglishBookId,
  skillId: EnglishSkillId,
  unit: EnglishUnit,
): readonly { word: string; picture: string }[] {
  return skillWords(bookId, skillId, unit).flatMap((w) =>
    w.picture && /^[a-z]{3,5}$/.test(w.word) && !isShownByAnExample(w.word)
      ? [{ word: w.word, picture: w.picture }]
      : [],
  );
}

const LOOK_LETTERS_SKILL: EnglishSkillId = 'en-look-phonics-initial';

/**
 * Case-pair letters for a unit. A single-letter CEC stage drills its own
 * letter (title "C"), a recog/review stage its whole block; a LOOK phonics
 * stage the letters it teaches whose two cases look unlike, as in the
 * workbook. Distractors come from the block either way. Empty when the unit
 * has no letters skill.
 */
export function extraCasePairLetters(unit: EnglishUnit): {
  readonly targets: readonly string[];
  readonly pool: readonly string[];
} {
  if (unit.skillIds.includes(LOOK_LETTERS_SKILL)) {
    const taught = phonicsInitialPool(unit.stage).map((w) => w.word[0] as string);
    return { targets: taught.filter((letter) => UNLIKE_CASES.includes(letter)), pool: taught };
  }
  const skill = unit.skillIds.find((id) => id.startsWith('en-letters-'));
  const block = skill?.replace('en-letters-', '');
  if (!block || !/^[a-z]-[a-z]$/.test(block)) return { targets: [], pool: [] };
  const pool: string[] = [];
  for (let c = block.charCodeAt(0); c <= block.charCodeAt(2); c++) {
    pool.push(String.fromCharCode(c));
  }
  const title = unit.title.trim();
  const targets = /^[A-Z]$/.test(title) ? [title.toLowerCase()] : pool;
  return { targets, pool };
}

/** Whether this skill's own words can fill a true/false round. */
function canTrueFalse(bookId: EnglishBookId, skillId: EnglishSkillId, unit: EnglishUnit): boolean {
  const objects = extraTrueFalseObjects(bookId, skillId, unit);
  return (
    extraTrueFalseColors(bookId, skillId, unit).length >= 2 ||
    objects.some((o) => objects.some((other) => other !== o && !extraLookAlike(o.word, other.word)))
  );
}

/**
 * Extra kinds per skill for one stage. CEC from stage 9: case-pair on the
 * letters skill, true-false on the words skill, spell-letters on the words
 * skill from stage 10. LOOK stages 1–3 and "Từ mới": spell-letters and
 * true-false on each words skill its own pool can fill, case-pair on the
 * first-letter skill of stages 2–3, whose eight words alone came back in
 * most runs. Workbook and extra book: nothing — their scripts rule.
 */
export function extraKindsForUnit(
  bookId: EnglishBookId,
  unit: EnglishUnit,
): Readonly<Partial<Record<EnglishSkillId, readonly ExtraKind[]>>> {
  const out: Partial<Record<EnglishSkillId, ExtraKind[]>> = {};
  const add = (skillId: EnglishSkillId, kind: ExtraKind): void => {
    out[skillId] = [...(out[skillId] ?? []), kind];
  };
  if (bookId === 'cec' && unit.stage >= 9) {
    for (const skillId of unit.skillIds) {
      if (skillId.startsWith('en-letters-') && extraCasePairLetters(unit).targets.length > 0) {
        add(skillId, 'case-pair');
      }
      if (skillId.startsWith('en-words-')) {
        if (canTrueFalse(bookId, skillId, unit)) add(skillId, 'true-false');
        if (unit.stage >= 10 && extraSpellWords(bookId, skillId, unit).length >= 3) {
          add(skillId, 'spell-letters');
        }
      }
    }
  }
  if (bookId === 'look' && (unit.stage <= 3 || unit.title.includes('Từ mới'))) {
    for (const skillId of unit.skillIds) {
      if (canTrueFalse(bookId, skillId, unit)) add(skillId, 'true-false');
      if (extraSpellWords(bookId, skillId, unit).length >= 3) add(skillId, 'spell-letters');
      if (skillId === LOOK_LETTERS_SKILL && unit.stage <= 3) add(skillId, 'case-pair');
    }
  }
  return out;
}
