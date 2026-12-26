// Extra-kind generators (pure): the workbook's case-pair,
// spell-letters and true-false built from the skill's own words, for the
// CEC and LOOK stages that extra-kinds-by-stage names. The workbook
// generators keep their own pools; these only run when the planner lent the
// kind (`variant.extraKind`).
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import {
  type ExtraKind,
  extraCasePairLetters,
  extraLookAlike,
  extraSpellWords,
  extraTrueFalseColors,
  extraTrueFalseObjects,
} from '../../content/extra-kinds-by-stage';
import {
  casePairConfusable,
  casePairKeyWord,
  casePairPrompt,
} from '../../content/look-wb/look-wb-case-pair';
import type { EnglishBookId, EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';
import { extraLetterFor } from './spell-letters-item';
import { trueFalsePair } from './true-false-item';

/** Which book a unit belongs to, from its id (`unit-9` CEC, `look-unit-11` LOOK). */
function bookOf(unit: EnglishUnit): EnglishBookId {
  return unit.id.startsWith('look-unit-') ? 'look' : 'cec';
}

function extraCasePairItem(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): EnglishItem {
  const { targets, pool } = extraCasePairLetters(unit);
  if (targets.length === 0) throw new Error(`case-pair: no letters for stage ${unit.stage}`);
  const letter = pick(rng, targets);
  // The block's own letters first. A CEC recog block of four fills the board,
  // mirror letters included: telling B from d is the lesson there. LOOK leaves
  // them out, as its workbook does.
  const mirrorsStay = bookOf(unit) === 'cec';
  const distractors = shuffle(
    rng,
    pool.filter((other) => other !== letter && (mirrorsStay || !casePairConfusable(letter, other))),
  ).slice(0, 3);
  // A two-letter block cannot fill four choices from itself; widen to the
  // alphabet, still unlike the target.
  for (const other of shuffle(rng, [...'abcdefghijklmnopqrstuvwxyz'])) {
    if (distractors.length >= 3) break;
    if (other !== letter && !distractors.includes(other) && !casePairConfusable(letter, other)) {
      distractors.push(other);
    }
  }
  const choices = shuffle(rng, [letter, ...distractors]);
  return {
    kind: 'case-pair',
    skillId,
    source: 'own',
    prompt: casePairPrompt(letter),
    letter,
    // The word the board's spoken hint says ("B is for ball."), so the meaning shown
    // afterwards is that word's and not another word of the stage.
    keyWord: casePairKeyWord(letter),
    choices,
    answer: choices.indexOf(letter),
  };
}

function extraSpellItem(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): EnglishItem {
  const pool = extraSpellWords(bookOf(unit), skillId, unit);
  if (pool.length === 0) throw new Error(`spell: no 3–5 letter word for stage ${unit.stage}`);
  const { word, picture } = pick(rng, pool);
  const extra = rng() < 0.5 ? extraLetterFor(word, rng) : null;
  return {
    kind: 'order-words',
    skillId,
    source: 'own',
    words: [...word],
    picture,
    ...(extra ? { extraTiles: [extra] } : {}),
  };
}

function extraTrueFalseItem(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): EnglishItem {
  const objects = extraTrueFalseObjects(bookOf(unit), skillId, unit);
  const colors = extraTrueFalseColors(bookOf(unit), skillId, unit);
  const pair = trueFalsePair(rng, objects, objects, undefined, {
    colors,
    alike: (a, b) => {
      if (extraLookAlike(a, b)) return true;
      const pa = objects.find((o) => o.word === a)?.picture;
      const pb = objects.find((o) => o.word === b)?.picture;
      return pa !== undefined && pa === pb;
    },
  });
  const answer = rng() < 0.5;
  return {
    kind: 'true-false',
    skillId,
    source: 'own',
    pictures: pair.pictures,
    sentence: answer ? pair.trueSentence : pair.falseSentence,
    answer,
  };
}

/** Build one lent-kind item from the skill's own words. */
export function extraKindItem(
  extraKind: ExtraKind,
  skillId: EnglishSkillId,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  switch (extraKind) {
    case 'case-pair':
      return extraCasePairItem(skillId, unit, rng);
    case 'spell-letters':
      return extraSpellItem(skillId, unit, rng);
    case 'true-false':
      return extraTrueFalseItem(skillId, unit, rng);
  }
}
