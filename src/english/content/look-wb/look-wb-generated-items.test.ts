import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { generateItem } from '../../engine/item-generators';
import type { EnglishItem } from '../../english-types';
import { itemTexts, oneAnswerProblems } from './look-wb-generated-item-checks';
import { LOOK_WB_LAST_STAGE } from './look-wb-kind-support';
import { lookWbKnownWords } from './look-wb-known-words';
import { bankWordsIn } from './look-wb-stage-gate-helpers';
import { lookWbUnitForStage } from './look-wb-units';

const STAGES = Array.from({ length: LOOK_WB_LAST_STAGE }, (_, i) => i + 1);
const SEEDS = 50;

/** Every item the stage's script makes over 50 seeds, cycling the three tiers. */
function stageItems(stage: number): EnglishItem[] {
  const unit = lookWbUnitForStage(stage);
  const items: EnglishItem[] = [];
  for (const slot of unit.script ?? []) {
    for (let seed = 0; seed < SEEDS; seed++) {
      const tier = ((seed % 3) + 1) as SkillTier;
      const own = slot.ownFallback ?? slot;
      items.push(
        generateItem(own.skillId, own.kind, tier, unit, mulberry32(seed * 31 + stage), {
          pictureFill: slot.pictureFill === true,
        }),
      );
    }
  }
  expect(items.length, `stage ${stage} makes no item`).toBe((unit.rounds ?? 0) * SEEDS);
  return items;
}

describe('LOOK workbook generated items', () => {
  it('use only LOOK words taught by their stage', () => {
    for (const stage of STAGES) {
      const known = lookWbKnownWords(stage);
      const unknown = new Set<string>();
      for (const item of stageItems(stage)) {
        for (const text of itemTexts(item)) {
          for (const word of bankWordsIn(text)) if (!known.has(word)) unknown.add(word);
        }
      }
      expect([...unknown], `stage ${stage}`).toEqual([]);
    }
  });

  it('each have exactly one right answer', () => {
    for (const stage of STAGES) {
      for (const item of stageItems(stage)) {
        const problems = oneAnswerProblems(item);
        expect(problems, `stage ${stage} ${item.kind} ${itemTexts(item).join(' | ')}`).toEqual([]);
      }
    }
  });
});
