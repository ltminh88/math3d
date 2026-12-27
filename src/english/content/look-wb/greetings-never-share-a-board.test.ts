// "hello" is a waving hand, "hi" a raised one and "goodbye" an open palm: on one board a child can
// only guess which is which. The boards are read through the generators, as a child meets them.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { generateItem } from '../../engine/item-generators';
import type { EnglishItem, EnglishUnit } from '../../english-types';
import { lookWordByName } from '../look/look-units';
import { LOOK_EX_UNITS } from '../look-ex/look-ex-units';
import { LOOK_WB_UNITS } from './look-wb-units';

/** The kinds of question in which a child tells the pictures of a unit's own words apart. */
const BOARDS = ['match-pairs', 'listen-pick-picture', 'true-false', 'place-sticker'];
/** Matches sentences, not words. */
const SENTENCES = 'en-lwb-sentence-match';
const GREETINGS = ['hello', 'hi', 'goodbye'].map((word) => lookWordByName(word)?.picture);

/** Where the extra book keeps a question in its pack, the one asked while the pack is missing. */
const wordBoards = (unit: EnglishUnit) =>
  (unit.script ?? [])
    .map((slot) => slot.ownFallback ?? slot)
    .filter((slot) => BOARDS.includes(slot.kind) && slot.skillId !== SENTENCES);

/** The pictures a child has to tell apart on the question. */
function pictures(item: EnglishItem): string[] {
  switch (item.kind) {
    case 'match-pairs':
      return item.pairs.map((pair) => pair.picture);
    case 'listen-pick-picture':
      return item.choices.map((choice) => choice.picture);
    case 'true-false':
      return [...item.pictures];
    case 'place-sticker':
      return item.stickers.map((sticker) => sticker.picture);
    default:
      return [];
  }
}

describe('the greetings of the LOOK workbook and the extra book', () => {
  it('have a picture each', () => {
    expect(new Set(GREETINGS).size).toBe(3);
    expect(GREETINGS).not.toContain(undefined);
  });

  it('never stand on one board, and each still has its turn', () => {
    const together: string[] = [];
    const met = new Set<string>();
    for (const unit of [...LOOK_WB_UNITS, ...LOOK_EX_UNITS])
      for (const slot of wordBoards(unit))
        for (let seed = 0; seed < 150; seed++) {
          const tier = ((seed % 3) + 1) as SkillTier;
          const rng = mulberry32(seed * 104729 + unit.stage);
          const item = generateItem(slot.skillId, slot.kind, tier, unit, rng, {});
          const greetings = pictures(item).filter((picture) => GREETINGS.includes(picture));
          for (const picture of greetings) met.add(picture);
          if (greetings.length > 1) together.push(`${unit.id} ${slot.kind} seed ${seed}`);
        }
    expect(together.slice(0, 5), `${together.length} boards`).toEqual([]);
    expect(met.size).toBe(3);
  });
});
