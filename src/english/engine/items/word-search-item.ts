// Word-search generator (LOOK workbook, pure): a review stage hides 4 of its listed words (from
// its own two lessons) in a 6×6 grid (reviews 4–6: 5 words in 7×7). No two words look alike,
// share a picture, or sit inside each other. Two forms: the list
// shows the words, or only their pictures, each with a speaker.
import { type Rng, shuffle } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import { WORD_SEARCH_GRID_SIZES } from '../../content/look-wb/look-wb-kind-support';
import { lookAlike } from '../../content/look-wb/look-wb-look-alike-families';
import { WORD_SEARCH_WORDS } from '../../content/look-wb/look-wb-word-search-words';
import type { EnglishItem, EnglishSkillId, EnglishUnit, EnglishWord } from '../../english-types';
import { buildWordSearchGrid } from '../word-search-grid';

const reversed = (word: string): string => [...word].reverse().join('');

/** Two words a grid can hide together. */
function canShareGrid(a: EnglishWord, b: EnglishWord): boolean {
  if (lookAlike(a.word, b.word) || a.picture === b.picture) return false;
  const [long, short] = a.word.length >= b.word.length ? [a.word, b.word] : [b.word, a.word];
  return !long.includes(short) && !long.includes(reversed(short));
}

export function wordSearchItem(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): EnglishItem {
  const size = WORD_SEARCH_GRID_SIZES[unit.stage];
  if (!size) throw new Error(`word-search: workbook stage ${unit.stage} is not a review stage`);
  const count = size === 6 ? 4 : 5;
  const pool = (WORD_SEARCH_WORDS[unit.stage] ?? []).map((name) => {
    const word = lookWordByName(name);
    if (!word?.picture) throw new Error(`word-search: no LOOK picture for "${name}"`);
    return word;
  });
  const chosen: EnglishWord[] = [];
  for (const word of shuffle(rng, pool)) {
    if (chosen.length === count) break;
    if (chosen.every((other) => canShareGrid(word, other))) chosen.push(word);
  }
  if (chosen.length < count) {
    throw new Error(`word-search: not enough words for workbook stage ${unit.stage}`);
  }
  const { rows, placements } = buildWordSearchGrid(
    chosen.map((w) => w.word),
    size,
    rng,
  );
  const showWords = rng() < 0.5;
  return {
    kind: 'word-search',
    skillId,
    source: 'own',
    rows,
    words: chosen.map((w) => {
      const at = placements.find((p) => p.word === w.word);
      if (!at) throw new Error(`word-search: "${w.word}" was not placed`);
      return {
        word: w.word,
        picture: w.picture as string,
        row: at.row,
        col: at.col,
        across: at.across,
      };
    }),
    showWords,
  };
}
