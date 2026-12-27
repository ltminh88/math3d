// While the extra book's pack is missing, some of its questions are asked as a board of the unit's
// own words instead. "hello", "hi" and "goodbye" never stand on one board there either: a waving
// hand, a raised one and an open palm cannot be told apart. Its other boards:
// ../look-wb/greetings-never-share-a-board.test.ts.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { generateItem } from '../../engine/item-generators';
import { lookWordByName } from '../look/look-units';
import { LOOK_EX_UNITS } from './look-ex-units';

const GREETINGS = ['hello', 'hi', 'goodbye'].map((word) => lookWordByName(word)?.picture);

describe('the boards asked while the pack is missing', () => {
  it('show no two greetings at once', () => {
    const together: string[] = [];
    const met = new Set<string>();
    let boards = 0;
    for (const unit of LOOK_EX_UNITS)
      for (const { ownFallback } of unit.script ?? [])
        if (ownFallback?.kind === 'match-pairs')
          for (let seed = 0; seed < 150; seed++) {
            const tier = ((seed % 3) + 1) as SkillTier;
            const rng = mulberry32(seed * 104729 + unit.stage);
            const item = generateItem(ownFallback.skillId, ownFallback.kind, tier, unit, rng, {});
            if (item.kind !== 'match-pairs') throw new Error('another kind of board');
            boards++;
            const greetings = item.pairs
              .map((pair) => pair.picture)
              .filter((picture) => GREETINGS.includes(picture));
            for (const picture of greetings) met.add(picture);
            if (greetings.length > 1) together.push(`${unit.id} seed ${seed}`);
          }
    expect(together.slice(0, 5), `${together.length} of ${boards} boards`).toEqual([]);
    expect(boards).toBeGreaterThan(0);
    expect(met.size, 'greetings met').toBe(3);
  });
});
