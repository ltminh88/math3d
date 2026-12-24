import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { CEC_LOOK_ALIKE_PICTURES, picturesLookAlike } from '../../content/cec-look-alike-pictures';
import { wordByName } from '../../content/word-bank';
import { ENGLISH_BOOKS } from '../../english-books';
import { listenPickPictureItem } from './listen-pick-picture-item';
import { matchPairsItem } from './match-pairs-item';

const CEC_STAGES = Array.from({ length: 48 }, (_, i) => i + 1);

/** The look-alike pairs among the words of one board. */
const alikeIn = (words: readonly string[]): string[] =>
  words.flatMap((a, i) =>
    words.slice(i + 1).flatMap((b) => (picturesLookAlike(a, b) ? [`${a} + ${b}`] : [])),
  );

describe('pictures on one CEC board can be told apart', () => {
  it('every word of the list is a pictured CEC word', () => {
    for (const word of CEC_LOOK_ALIKE_PICTURES.flat()) {
      expect(wordByName(word)?.picture, word).toBeTruthy();
    }
  });

  it('no board shows two pictures that could be taken for each other', () => {
    const problems = new Set<string>();
    for (const stage of CEC_STAGES) {
      const unit = ENGLISH_BOOKS.cec.unitForStage(stage);
      for (const skill of unit.skillIds) {
        if (!skill.startsWith('en-words-') && !skill.startsWith('en-topic-')) continue;
        for (let seed = 0; seed < 120; seed++) {
          const listen = listenPickPictureItem(skill, 2, unit, mulberry32(seed));
          if (listen.kind === 'listen-pick-picture') {
            for (const pair of alikeIn(listen.choices.map((c) => c.word))) {
              problems.add(`stage ${stage} listening: ${pair}`);
            }
          }
          const match = matchPairsItem(skill, unit, mulberry32(seed));
          if (match.kind === 'match-pairs') {
            for (const pair of alikeIn(match.pairs.map((p) => p.word))) {
              problems.add(`stage ${stage} matching: ${pair}`);
            }
          }
        }
      }
    }
    expect([...problems]).toEqual([]);
  });
});
