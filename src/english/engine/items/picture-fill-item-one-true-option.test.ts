// A picture fill must have exactly one true answer: the prompt picture shows its word and nothing
// else, and no wrong option is also true of it (a kitchen is in the house).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { lookWordByName } from '../../content/look/look-units';
import { clearOnBoard } from '../../content/look-wb/look-wb-clear-pictures';
import { PICTURE_FILL_UNITS } from '../../content/look-wb/look-wb-kind-support';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import type { EnglishSkillId, FillPatternItem } from '../../english-types';
import { generateItem } from '../item-generators';

const unit = lookWbUnitForStage(21);
const ROOMS = ['kitchen', 'bedroom', 'bathroom', 'living room'];

const bankWord = (word: string): string => (lookWordByName(word) ? word : word.replace(/s$/, ''));

function eachItem(check: (item: FillPatternItem, answer: string, label: string) => void): void {
  for (const n of PICTURE_FILL_UNITS) {
    const skillId = `en-look-u${n}-pattern` as EnglishSkillId;
    for (let seed = 0; seed < 300; seed++) {
      const tier = ((seed % 3) + 1) as SkillTier;
      const item = generateItem(skillId, 'fill-pattern', tier, unit, mulberry32(seed), {
        pictureFill: true,
      });
      if (item.kind !== 'fill-pattern') throw new Error(`unexpected kind ${item.kind}`);
      const answer = item.sentence[item.blankIndex] as string;
      check(item, answer, `u${n} "${item.sentence.join(' ')}" [${item.options.join(', ')}]`);
    }
  }
}

describe('picture fill: one true option', () => {
  it('the answer is a word whose picture shows it (never 🙂 for head, 🍳 for kitchen)', () => {
    const unclear = new Set<string>();
    eachItem((_item, answer, label) => {
      const word = lookWordByName(bankWord(answer));
      if (!word || !clearOnBoard(word)) unclear.add(label);
    });
    expect([...unclear]).toEqual([]);
  });

  it('never offers "house" when the answer is a room in the house', () => {
    const bad = new Set<string>();
    eachItem((item, answer, label) => {
      if (ROOMS.includes(answer) && item.options.includes('house')) bad.add(label);
    });
    expect([...bad]).toEqual([]);
  });
});
