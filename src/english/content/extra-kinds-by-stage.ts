// Extra kinds by stage (phase 2): the workbook's three kinds — case-pair,
// spell-letters, true-false — lent to CEC and LOOK "Từ mới" stages without
// new skill ids and without touching `kindsForSkill`. The planner takes this
// table as an option; without it a run plans exactly as before. A kind is
// only offered where the stage's own words can fill it (spell pool ≥ 3,
// true/false objects ≥ 2), so a thin stage simply keeps its old kinds.
import type {
  EnglishBookId,
  EnglishItemKind,
  EnglishSkillId,
  EnglishUnit,
  ExtraKind,
} from '../english-types';
import { lookAlike } from './look-wb/look-wb-look-alike-families';
import { TRUE_FALSE_OBJECT_WORDS } from './look-wb/look-wb-true-false-objects';

export type { ExtraKind };

/** The item kind each extra kind is planned and generated as. */
export const EXTRA_KIND_ITEM_KIND: Readonly<Record<ExtraKind, EnglishItemKind>> = {
  'case-pair': 'case-pair',
  'spell-letters': 'order-words',
  'true-false': 'true-false',
};

/**
 * Things a CEC true/false sentence may name: bank words with a clear
 * picture, consonant-initial (so "a" always fits) with a plain -s plural.
 * Left out: people, body parts, uncountables (milk, jam), vowel-initial
 * words (egg, arm), -es plurals (fox, watch) and unique things (sun, moon).
 */
const CEC_TRUE_FALSE_OBJECTS: readonly string[] = [
  'bag',
  'ball',
  'banana',
  'bat',
  'bear',
  'bird',
  'cake',
  'cap',
  'car',
  'cat',
  'clock',
  'cow',
  'doll',
  'door',
  'drum',
  'duck',
  'fish',
  'frog',
  'goat',
  'guitar',
  'hat',
  'hippo',
  'horse',
  'house',
  'jewel',
  'jug',
  'kettle',
  'key',
  'king',
  'kite',
  'koala',
  'lamp',
  'lamb',
  'lemon',
  'lion',
  'mouse',
  'nest',
  'nose',
  'nut',
  'panda',
  'pear',
  'pen',
  'pig',
  'pizza',
  'plane',
  'queen',
  'quail',
  'quilt',
  'rabbit',
  'robot',
  'ruler',
  'shirt',
  'snail',
  'snake',
  'sock',
  'taxi',
  'tent',
  'tiger',
  'train',
  'uniform',
  'van',
  'vase',
  'vest',
  'vet',
  'volleyball',
  'whale',
  'wolf',
  'yolk',
  'zebra',
  'zip',
  'zoo',
];

/** Colours a true/false card may name, when the stage has taught them. */
const TRUE_FALSE_COLOR_WORDS: readonly string[] = [
  'red',
  'blue',
  'green',
  'yellow',
  'purple',
  'black',
];

/**
 * Picture families a child could mix up at a glance, on top of the LOOK
 * workbook families: two of one family never share a true/false scene.
 */
export const EXTRA_LOOK_ALIKE_FAMILIES: readonly (readonly string[])[] = [
  ['yolk', 'egg'],
  ['ball', 'volleyball'],
  ['jug', 'kettle'],
  ['van', 'taxi'],
  ['uniform', 'shirt', 'vest'],
  ['noodles', 'mix'],
];

export interface ExtraTrueFalseObject {
  readonly word: string;
  readonly plural: string;
  readonly picture: string;
}

/** Workbook look-alike families plus the CEC pairs above. */
export function extraLookAlike(a: string, b: string): boolean {
  return (
    lookAlike(a, b) ||
    EXTRA_LOOK_ALIKE_FAMILIES.some((family) => family.includes(a) && family.includes(b))
  );
}

/** The unit's own words by name, pictured ones only. */
function picturedWords(unit: EnglishUnit): Map<string, string> {
  const out = new Map<string, string>();
  for (const w of unit.words) if (w.picture) out.set(w.word, w.picture);
  return out;
}

/** True/false objects the stage itself has taught, with the stage's pictures. */
export function extraTrueFalseObjects(
  bookId: EnglishBookId,
  unit: EnglishUnit,
): readonly ExtraTrueFalseObject[] {
  const pictured = picturedWords(unit);
  const list = bookId === 'look' ? TRUE_FALSE_OBJECT_WORDS : CEC_TRUE_FALSE_OBJECTS;
  return list.flatMap((word) => {
    const picture = pictured.get(word);
    return picture ? [{ word, plural: `${word}s`, picture }] : [];
  });
}

/** True/false colours the stage itself has taught, with the stage's pictures. */
export function extraTrueFalseColors(
  unit: EnglishUnit,
): readonly { readonly word: string; readonly picture: string }[] {
  const pictured = picturedWords(unit);
  return TRUE_FALSE_COLOR_WORDS.flatMap((word) => {
    const picture = pictured.get(word);
    return picture ? [{ word, picture }] : [];
  });
}

/** Words a spell round may use: the stage's own 3–5-letter pictured words. */
export function extraSpellWords(unit: EnglishUnit): readonly { word: string; picture: string }[] {
  return unit.words.flatMap((w) =>
    w.picture && /^[a-z]{3,5}$/.test(w.word) ? [{ word: w.word, picture: w.picture }] : [],
  );
}

/**
 * Case-pair letters for a CEC unit: a single-letter stage drills its own
 * letter (title "C"), a recog/review stage its whole block; distractors
 * come from the block either way. Empty when the unit has no letters skill.
 */
export function extraCasePairLetters(unit: EnglishUnit): {
  readonly targets: readonly string[];
  readonly pool: readonly string[];
} {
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

/**
 * Extra kinds per skill for one stage. CEC from stage 9: case-pair on the
 * letters skill, true-false on the words skill, spell-letters on the words
 * skill from stage 10. LOOK "Từ mới": spell-letters and true-false on the
 * words skill(s). Workbook and extra book: nothing — their scripts rule.
 */
export function extraKindsForUnit(
  bookId: EnglishBookId,
  unit: EnglishUnit,
): Readonly<Partial<Record<EnglishSkillId, readonly ExtraKind[]>>> {
  const spell = extraSpellWords(unit).length >= 3;
  const objects = extraTrueFalseObjects(bookId, unit);
  const trueFalse =
    extraTrueFalseColors(unit).length >= 2 ||
    objects.some((o) =>
      objects.some((other) => other !== o && !extraLookAlike(o.word, other.word)),
    );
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
        if (trueFalse) add(skillId, 'true-false');
        if (spell && unit.stage >= 10) add(skillId, 'spell-letters');
      }
    }
  }
  if (bookId === 'look' && unit.title.includes('Từ mới')) {
    for (const skillId of unit.skillIds) {
      if (trueFalse) add(skillId, 'true-false');
      if (spell) add(skillId, 'spell-letters');
    }
  }
  return out;
}
