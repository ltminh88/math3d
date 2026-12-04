import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import { BUILDER_SENTENCES } from '../../content/look-wb/look-wb-builder-sentences';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import type { SentenceBuilderItem } from '../../english-types';
import { generateItem } from '../item-generators';
import { isEnglishSkillPlannable, kindsForSkill } from '../item-planner';
import { grammaticalOrders } from '../sentence-builder-grammar';

const SKILL = 'en-lwb-sentence-builder' as const;

const make = (seed: number, stage: number): SentenceBuilderItem =>
  generateItem(
    SKILL,
    'sentence-builder',
    1,
    lookWbUnitForStage(stage),
    mulberry32(seed),
  ) as SentenceBuilderItem;

describe('sentence-builder generator', () => {
  it('the workbook skill makes sentence-builder items only, never planned by Leitner', () => {
    expect(kindsForSkill(SKILL)).toEqual(['sentence-builder']);
    expect(isEnglishSkillPlannable(SKILL)).toBe(false);
  });

  it('builds one written sentence the stage has the words for, with its picture', () => {
    for (const stage of [2, 3, 9, 15, 21]) {
      const allowed = BUILDER_SENTENCES.filter((e) => e.minStage <= stage);
      for (let seed = 0; seed < 60; seed++) {
        const item = make(seed, stage);
        const entry = allowed.find((e) => e.cards.join(' ') === item.cards.join(' '));
        expect(entry, `${item.cards.join(' ')} @ ${stage}`).toBeDefined();
        expect(item.picture).toBe(lookWordByName(entry?.word ?? '')?.picture);
        expect(item.source).toBe('own');
        expect(grammaticalOrders(item.cards)).toEqual([[...item.cards]]);
      }
    }
  });

  it('shows the picture while building in about half the items', () => {
    const shown = Array.from({ length: 200 }, (_, seed) => make(seed, 21).showPicture);
    const withPicture = shown.filter(Boolean).length;
    expect(withPicture).toBeGreaterThan(70);
    expect(withPicture).toBeLessThan(130);
  });

  it('is deterministic per seed and reaches most sentences on the last stage', () => {
    for (const seed of [1, 7, 42]) expect(make(seed, 21)).toEqual(make(seed, 21));
    const seen = new Set(Array.from({ length: 400 }, (_, i) => make(i, 21).cards.join(' ')));
    expect(seen.size).toBe(BUILDER_SENTENCES.length);
  });

  it('throws on stage 1, which has no sentence', () => {
    expect(() => make(1, 1)).toThrow(/no sentence/);
  });
});
