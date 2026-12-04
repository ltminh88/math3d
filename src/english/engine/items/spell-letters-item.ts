// Spelling generator (LOOK workbook, pure): one word the stage has taught, laid as lower-case
// letter tiles under its picture. Two forms: the word's letters only, or one extra letter tile
// that leaves no other real word to spell from the tiles.
import { pick, type Rng } from '../../../learning/seeded-rng';
import { LOOK_PATTERN_SENTENCE_LIST } from '../../content/look/look-patterns';
import { LOOK_WORD_BANK, lookWordByName } from '../../content/look/look-units';
import { lookWbKnownWords } from '../../content/look-wb/look-wb-known-words';
import {
  CVC_SPELL_FROM_STAGE,
  CVC_SPELL_WORDS,
  SPELL_WORDS,
} from '../../content/look-wb/look-wb-spell-words';
import { ENGLISH_WORD_BANK } from '../../content/word-bank';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

const EXTRA_LETTERS = 'bcdfghklmnprstw';

let realWords: readonly string[] | null = null;

/** One-word entries of both word banks and the LOOK pattern words, lower case. */
function knownRealWords(): readonly string[] {
  realWords ??= [
    ...new Set(
      [
        ...[...LOOK_WORD_BANK, ...ENGLISH_WORD_BANK].map((w) => w.word),
        ...LOOK_PATTERN_SENTENCE_LIST.flatMap((s) => s.words),
      ].map((w) => w.toLowerCase()),
    ),
  ].filter((w) => /^[a-z]+$/.test(w));
  return realWords;
}

function formable(word: string, tiles: readonly string[]): boolean {
  const left = [...tiles];
  for (const letter of word) {
    const at = left.indexOf(letter);
    if (at < 0) return false;
    left.splice(at, 1);
  }
  return true;
}

/** An extra letter after which the tiles still spell only `word`, or null when none fits. */
function extraLetterFor(word: string, rng: Rng): string | null {
  const rivals = knownRealWords().filter((w) => w !== word && w.length === word.length);
  const fits = [...EXTRA_LETTERS].filter(
    (letter) =>
      !word.includes(letter) && !rivals.some((rival) => formable(rival, [...word, letter])),
  );
  return fits.length > 0 ? pick(rng, fits) : null;
}

export function spellLettersItem(
  skillId: EnglishSkillId,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  const known = lookWbKnownWords(unit.stage);
  const list = unit.stage >= CVC_SPELL_FROM_STAGE ? CVC_SPELL_WORDS : SPELL_WORDS;
  const pool = list.filter((word) => known.has(word));
  if (pool.length === 0) throw new Error(`spell: no taught word for workbook stage ${unit.stage}`);
  const word = pick(rng, pool);
  const picture = lookWordByName(word)?.picture;
  if (!picture) throw new Error(`spell: no LOOK picture for "${word}"`);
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
