// LOOK U12 question fill (pure): "Can you ___? — Yes, I can." Every verb on offer is something a
// child can do, so a plain fill has several true answers. The item shows the picture of a child
// doing the answer verb, and the other options are verbs pictured differently, so only one fits.
// Asked verbs: the "Yes, I can." sentences whose bank picture shows the action itself. Left out:
// fly (no child can, and 🕊️ is a bird), jump (🤸 shows something else) and fish (🐟 is the
// animal, not fishing).
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import { type LookPatternSentence, lookBlankWord } from '../../content/look/look-patterns';
import { LOOK_PATTERN_QUESTION_SENTENCES } from '../../content/look/look-patterns-questions';
import { lookWordByName } from '../../content/look/look-units';
import { clearOnBoard } from '../../content/look-wb/look-wb-clear-pictures';
import type { EnglishItem, EnglishSkillId } from '../../english-types';
import { PICTURE_FILL_OPTIONS } from './picture-fill-item';

export const CAN_YOU_FILL_SKILL: EnglishSkillId = 'en-look-u12-pattern-questions';

/** Verbs whose bank picture is a thing, not a child doing the verb. */
const PICTURE_IS_NOT_THE_ACTION = new Set(['fish']);

const actionPictured = (verb: string): boolean => {
  const entry = lookWordByName(verb);
  return entry !== undefined && clearOnBoard(entry) && !PICTURE_IS_NOT_THE_ACTION.has(verb);
};

/** The U12 sentences a "Can you ___?" picture fill may ask. */
export function canYouPictureSentences(): LookPatternSentence[] {
  return (LOOK_PATTERN_QUESTION_SENTENCES[12] ?? []).filter(
    (s) => s.question === 'Yes, I can.' && actionPictured(lookBlankWord(s)),
  );
}

export function canYouPictureFillItem(rng: Rng): EnglishItem {
  const sentences = canYouPictureSentences();
  const picked = pick(rng, sentences);
  const answer = lookBlankWord(picked);
  const picture = lookWordByName(answer)?.picture as string;
  const wrong = sentences
    .map(lookBlankWord)
    .filter((verb) => verb !== answer && lookWordByName(verb)?.picture !== picture);
  return {
    kind: 'fill-pattern',
    skillId: CAN_YOU_FILL_SKILL,
    source: 'own',
    sentence: [...picked.words],
    blankIndex: picked.words.length - 1,
    options: shuffle(rng, [answer, ...shuffle(rng, wrong).slice(0, PICTURE_FILL_OPTIONS - 1)]),
    picture,
    question: picked.question,
  };
}
