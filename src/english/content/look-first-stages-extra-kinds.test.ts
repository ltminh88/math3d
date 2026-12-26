import { describe, expect, it } from 'vitest';
import { rewardPolicyFor } from '../../learning/reward-policy';
import { mulberry32 } from '../../learning/seeded-rng';
import { generateItem, poolFor } from '../engine/item-generators';
import { ENGLISH_BOOKS } from '../english-books';
import type { EnglishItem } from '../english-types';
import { EXTRA_KIND_ITEM_KIND, extraKindsForUnit } from './extra-kinds-by-stage';
import { casePairConfusable } from './look-wb/look-wb-case-pair';

const look = ENGLISH_BOOKS.look;
const PHONICS = 'en-look-phonics-initial';
const FRAME_WORDS = new Set(['it', 'is', 'a', 'there', 'are', 'two', 'three', 'four']);

function askedWords(item: EnglishItem): string[] {
  if (item.kind === 'order-words') return [item.words.join('')];
  if (item.kind !== 'true-false') throw new Error(`unexpected lent kind ${item.kind}`);
  return item.sentence
    .replace('.', '')
    .split(' ')
    .map((raw) => raw.toLowerCase().replace("'s", ''))
    .filter((word) => !FRAME_WORDS.has(word))
    .map((word) => (word.endsWith('s') ? word.slice(0, -1) : word));
}

describe('lent kinds on the first LOOK stages', () => {
  it('lends only the kinds each skill can fill on stages 1–3 and 9', () => {
    expect(extraKindsForUnit('look', look.unitForStage(1))).toEqual({
      'en-look-starter-numbers': ['spell-letters'],
      'en-look-starter-colors': ['true-false', 'spell-letters'],
    });
    expect(extraKindsForUnit('look', look.unitForStage(2))).toEqual({
      'en-look-u1-words': ['true-false', 'spell-letters'],
      'en-look-u2-words': ['true-false', 'spell-letters'],
      'en-look-phonics-initial': ['case-pair'],
    });
    expect(extraKindsForUnit('look', look.unitForStage(3))).toEqual({
      'en-look-u3-words': ['spell-letters'],
      'en-look-u4-words': ['spell-letters'],
      'en-look-phonics-initial': ['case-pair'],
    });
    expect(extraKindsForUnit('look', look.unitForStage(9))).toEqual(
      extraKindsForUnit('look', look.unitForStage(1)),
    );
  });

  it('leaves stages 4–8 without lent kinds', () => {
    for (let stage = 4; stage <= 8; stage++) {
      expect(extraKindsForUnit('look', look.unitForStage(stage)), `stage ${stage}`).toEqual({});
    }
  });

  it('asks only words from the skill being scored', () => {
    for (const stage of [1, 2, 3, 9]) {
      const unit = look.unitForStage(stage);
      const extra = extraKindsForUnit('look', unit);
      for (const skillId of unit.skillIds.filter((id) => id !== PHONICS)) {
        const ownWords = new Set(poolFor(skillId, unit).map((word) => word.word));
        for (const extraKind of extra[skillId] ?? []) {
          for (let seed = 0; seed < 200; seed++) {
            const item = generateItem(
              skillId,
              EXTRA_KIND_ITEM_KIND[extraKind],
              1,
              unit,
              mulberry32(seed * 31 + stage),
              { extraKind },
            );
            for (const word of askedWords(item)) {
              expect(ownWords.has(word), `stage ${stage} ${skillId}: ${word}`).toBe(true);
            }
          }
        }
      }
    }
  });

  it('pays for a pair of letters what the first-letter question pays whose place it takes', () => {
    expect(rewardPolicyFor('grade3', 'case-pair', 'look')).toBe('praise-only');
    expect(rewardPolicyFor('grade3', 'case-pair', 'look-wb'), 'one of its own kinds').toBe('full');
    for (const learner of ['grade1', 'grade3'] as const)
      expect(rewardPolicyFor(learner, 'case-pair', 'look')).toBe(
        rewardPolicyFor(learner, 'letter-pick', 'look'),
      );
  });

  it('pairs capitals whose small letter looks unlike, among the letters the stage teaches', () => {
    for (const [stage, taught, targets] of [
      [2, 'abcdefgh', 'abdefgh'],
      [3, 'ijklmnop', 'jkmn'],
    ] as const) {
      const unit = look.unitForStage(stage);
      const asked = new Set<string>();
      for (let seed = 0; seed < 200; seed++) {
        const item = generateItem(PHONICS, 'case-pair', 1, unit, mulberry32(seed), {
          extraKind: 'case-pair',
        });
        if (item.kind !== 'case-pair') throw new Error(`unexpected kind ${item.kind}`);
        asked.add(item.letter);
        expect(item.choices).toHaveLength(4);
        expect(new Set(item.choices).size).toBe(4);
        expect(item.choices[item.answer]).toBe(item.letter);
        for (const choice of item.choices) {
          expect(taught).toContain(choice);
          expect(casePairConfusable(item.letter, choice) && choice !== item.letter).toBe(false);
        }
        expect(item.keyWord?.[0]).toBe(item.letter);
      }
      expect([...asked].sort().join('')).toBe(targets);
    }
  });
});
