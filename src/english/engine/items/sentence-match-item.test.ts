import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import { lookAlike } from '../../content/look-wb/look-wb-look-alike-families';
import { MATCH_SENTENCES } from '../../content/look-wb/look-wb-match-sentences';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import type { MatchPairsItem } from '../../english-types';
import { generateItem } from '../item-generators';

const SKILL = 'en-lwb-sentence-match' as const;

function matchAt(stage: number, seed: number): MatchPairsItem {
  const item = generateItem(SKILL, 'match-pairs', 1, lookWbUnitForStage(stage), mulberry32(seed));
  if (item.kind !== 'match-pairs') throw new Error(`unexpected kind ${item.kind}`);
  return item;
}

const entryOf = (sentence: string) => {
  const entry = MATCH_SENTENCES.find((e) => e.sentence === sentence);
  if (!entry) throw new Error(`not a match sentence: ${sentence}`);
  return entry;
};

describe('sentence-match generator', () => {
  it('is deterministic per seed and varies across seeds', () => {
    expect(matchAt(12, 4)).toEqual(matchAt(12, 4));
    const boards = new Set(
      Array.from({ length: 30 }, (_, s) =>
        matchAt(12, s)
          .pairs.map((p) => p.word)
          .join('|'),
      ),
    );
    expect(boards.size).toBeGreaterThan(20);
  });

  it('pairs each written sentence with its own picture, always 3 pairs', () => {
    for (let stage = 2; stage <= 21; stage++) {
      for (let seed = 0; seed < 40; seed++) {
        const item = matchAt(stage, seed);
        expect(item.skillId).toBe(SKILL);
        expect(item.pairs, `stage ${stage} seed ${seed}`).toHaveLength(3);
        for (const pair of item.pairs) {
          expect(pair.picture).toBe(lookWordByName(entryOf(pair.word).word)?.picture);
        }
      }
    }
  });

  it('never shows two look-alike or equal pictures on one board', () => {
    for (let stage = 2; stage <= 21; stage++) {
      for (let seed = 0; seed < 25; seed++) {
        const { pairs } = matchAt(stage, seed);
        expect(new Set(pairs.map((p) => p.picture)).size).toBe(pairs.length);
        const words = pairs.map((p) => entryOf(p.word).word);
        for (const [i, a] of words.entries()) {
          for (const b of words.slice(i + 1)) expect(lookAlike(a, b), `${a} / ${b}`).toBe(false);
        }
      }
    }
  });

  it('uses only sentences the stage has the words for, and needs stage 2', () => {
    for (let stage = 2; stage <= 21; stage++) {
      for (let seed = 0; seed < 25; seed++) {
        for (const pair of matchAt(stage, seed).pairs) {
          expect(entryOf(pair.word).minStage, `stage ${stage}`).toBeLessThanOrEqual(stage);
        }
      }
    }
    expect(() => matchAt(1, 1)).toThrow(/stage 1/);
  });
});
