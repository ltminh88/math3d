// Sentence-match generator (LOOK workbook, pure): 3 written sentences the stage has the words
// for, each paired with its own picture. No two pictures on a board are equal or look alike, and
// the content tests make sure no sentence also fits another picture it can share a board with. A
// lesson board shows two sentences about its own unit and one from an earlier unit.
import { type Rng, shuffle } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import { contentStageOf } from '../../content/look-ex/look-ex-stage-table';
import { splitByLessonUnit } from '../../content/look-wb/look-wb-item-rules';
import { lookAlike } from '../../content/look-wb/look-wb-look-alike-families';
import { MATCH_SENTENCES, type MatchSentence } from '../../content/look-wb/look-wb-match-sentences';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

export const SENTENCE_MATCH_PAIRS = 3;

/** A lesson board leads with this many sentences about its own unit; earlier units fill the rest. */
const OWN_PER_LESSON_BOARD = 2;

/** The sentences to try, in order: shuffled, a lesson's own two first. */
function candidates(unit: EnglishUnit, rng: Rng): MatchSentence[] {
  const pool = MATCH_SENTENCES.filter((e) => e.minStage <= contentStageOf(unit));
  const split = splitByLessonUnit(unit, pool, (e) => e.word);
  if (!split || split.own.length === 0 || split.earlier.length === 0) return shuffle(rng, pool);
  const own = shuffle(rng, split.own);
  return [
    ...own.slice(0, OWN_PER_LESSON_BOARD),
    ...shuffle(rng, split.earlier),
    ...own.slice(OWN_PER_LESSON_BOARD),
  ];
}

function pictureOf(entry: MatchSentence): string {
  const picture = lookWordByName(entry.word)?.picture;
  if (!picture) throw new Error(`sentence-match: no LOOK picture for "${entry.word}"`);
  return picture;
}

export function sentenceMatchItem(
  skillId: EnglishSkillId,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  const chosen: MatchSentence[] = [];
  for (const entry of candidates(unit, rng)) {
    if (chosen.length === SENTENCE_MATCH_PAIRS) break;
    const clashes = chosen.some(
      (c) => lookAlike(c.word, entry.word) || pictureOf(c) === pictureOf(entry),
    );
    if (!clashes) chosen.push(entry);
  }
  if (chosen.length < SENTENCE_MATCH_PAIRS) {
    throw new Error(`sentence-match: not enough sentences for workbook stage ${unit.stage}`);
  }
  return {
    kind: 'match-pairs',
    skillId,
    source: 'own',
    pairs: chosen.map((entry) => ({ word: entry.sentence, picture: pictureOf(entry) })),
  };
}
