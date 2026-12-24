// Every sentence the lent true/false list can make must be plain correct
// English (a plain -s plural), and no two look-alike pictures may share a
// scene — a taxi is also a car, a duck is also a bird, so marking the other
// name wrong would be unfair.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { generateItem } from '../engine/item-generators';
import { ENGLISH_BOOKS } from '../english-books';
import { CEC_TRUE_FALSE_OBJECTS, extraLookAlike } from './extra-true-false-words';

const IRREGULAR_PLURALS: Readonly<Record<string, string>> = {
  fish: 'fish',
  mouse: 'mice',
  wolf: 'wolves',
  sheep: 'sheep',
  deer: 'deer',
  child: 'children',
  foot: 'feet',
  tooth: 'teeth',
  goose: 'geese',
  man: 'men',
  woman: 'women',
};

const LOOK_ALIKE_PAIRS: readonly (readonly [string, string])[] = [
  ['car', 'taxi'],
  ['car', 'van'],
  ['taxi', 'van'],
  ['bird', 'duck'],
  ['bird', 'quail'],
  ['duck', 'quail'],
  ['bear', 'panda'],
  ['bear', 'koala'],
  ['panda', 'koala'],
  ['cat', 'lion'],
  ['cat', 'tiger'],
  ['lion', 'tiger'],
  ['goat', 'lamb'],
  ['jug', 'kettle'],
  ['jug', 'vase'],
  ['kettle', 'vase'],
];

describe('lent true/false words', () => {
  it('every listed object takes a plain -s plural', () => {
    for (const word of CEC_TRUE_FALSE_OBJECTS) {
      expect(IRREGULAR_PLURALS[word], `${word} has an irregular plural`).toBeUndefined();
    }
  });

  it('no generated sentence names an irregular plural wrongly', () => {
    const book = ENGLISH_BOOKS.cec;
    const bad: string[] = [];
    for (let stage = 9; stage <= book.stages; stage++) {
      const unit = book.unitForStage(stage);
      const skillId = unit.skillIds.find((id) => id.startsWith('en-words-'));
      if (!skillId) continue;
      for (let seed = 0; seed < 200; seed++) {
        try {
          const item = generateItem(skillId, 'true-false', 1, unit, mulberry32(seed * 31 + stage), {
            extraKind: 'true-false',
          });
          if (item.kind !== 'true-false') continue;
          for (const [word, plural] of Object.entries(IRREGULAR_PLURALS)) {
            if (item.sentence.includes(`${word}s`) && plural !== `${word}s`) {
              bad.push(item.sentence);
            }
          }
        } catch {
          // A stage whose words cannot fill the kind simply offers none.
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('look-alike pairs never share a scene', () => {
    for (const [a, b] of LOOK_ALIKE_PAIRS) {
      expect(extraLookAlike(a, b), `${a} / ${b}`).toBe(true);
    }
  });
});
