// A picture of a house also shows its rooms (a kitchen is in the house), so a picture fill
// whose answer is "house" must not offer a room as a wrong option. Unit 6's "It's in the ___"
// frame has no other place left to offer, so the house sentence is not asked as a picture fill.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { PICTURE_FILL_UNITS } from '../../content/look-wb/look-wb-kind-support';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import type { EnglishSkillId } from '../../english-types';
import { generateItem } from '../item-generators';

const ROOMS = ['kitchen', 'bedroom', 'bathroom', 'living room'];
const unit = lookWbUnitForStage(21);

describe('picture fill: a house picture', () => {
  it('never offers a room as a wrong option', () => {
    const bad = new Set<string>();
    for (const n of PICTURE_FILL_UNITS) {
      const skillId = `en-look-u${n}-pattern` as EnglishSkillId;
      for (let seed = 0; seed < 400; seed++) {
        const tier = ((seed % 3) + 1) as SkillTier;
        const item = generateItem(skillId, 'fill-pattern', tier, unit, mulberry32(seed), {
          pictureFill: true,
        });
        if (item.kind !== 'fill-pattern' || item.sentence[item.blankIndex] !== 'house') continue;
        if (item.options.some((o) => ROOMS.includes(o))) bad.add(`[${item.options.join(', ')}]`);
      }
    }
    expect([...bad]).toEqual([]);
  });
});
