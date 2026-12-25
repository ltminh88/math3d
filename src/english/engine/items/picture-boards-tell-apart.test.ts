import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { LOOK_WORD_BANK } from '../../content/look/look-units';
import { ALSO_SHOWN_BY, picturesLookAlike } from '../../content/look-alike-pictures';
import { wordByName } from '../../content/word-bank';
import { ENGLISH_BOOKS } from '../../english-books';
import type { EnglishWord } from '../../english-types';
import { poolFor } from './item-shared';
import { listenPickPictureItem } from './listen-pick-picture-item';
import { matchPairsItem } from './match-pairs-item';

/** The look-alike pairs among the words of one board. */
const alikeIn = (words: readonly EnglishWord[]): string[] =>
  words.flatMap((a, i) =>
    words.slice(i + 1).flatMap((b) => (picturesLookAlike(a, b) ? [`${a.word} + ${b.word}`] : [])),
  );

describe('pictures on one board can be told apart', () => {
  it('every word of the list has a picture in one of the books', () => {
    const pictured = (word: string) =>
      wordByName(word)?.picture ?? LOOK_WORD_BANK.find((w) => w.word === word)?.picture;
    for (const [word, others] of Object.entries(ALSO_SHOWN_BY)) {
      for (const name of [word, ...others]) expect(pictured(name), name).toBeTruthy();
    }
  });

  it.each(['cec', 'look'] as const)('no %s board has two right pictures', (book) => {
    const problems = new Set<string>();
    for (let stage = 1; stage <= ENGLISH_BOOKS[book].stages; stage++) {
      const unit = ENGLISH_BOOKS[book].unitForStage(stage);
      for (const skill of unit.skillIds) {
        const pool = new Map(poolFor(skill, unit).map((w) => [w.word, w]));
        // Skills that ask in sentences have no board.
        if (!/words|topic|starter|phonics/.test(skill) || pool.size < 4) continue;
        const shown = (words: readonly string[]) => words.map((w) => pool.get(w) as EnglishWord);
        for (let seed = 0; seed < 120; seed++) {
          const listen = listenPickPictureItem(skill, 2, unit, mulberry32(seed));
          if (listen.kind === 'listen-pick-picture') {
            for (const pair of alikeIn(shown(listen.choices.map((c) => c.word)))) {
              problems.add(`stage ${stage} ${skill} listening: ${pair}`);
            }
          }
          const match = matchPairsItem(skill, unit, mulberry32(seed));
          if (match.kind === 'match-pairs') {
            for (const pair of alikeIn(shown(match.pairs.map((p) => p.word)))) {
              problems.add(`stage ${stage} ${skill} matching: ${pair}`);
            }
          }
        }
      }
    }
    expect([...problems]).toEqual([]);
  });
});
