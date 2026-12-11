import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import {
  PLACE_STICKER_SCENES,
  placeStickerInstruction,
} from '../../content/look-wb/look-wb-place-sticker';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import type { PlaceStickerItem } from '../../english-types';
import { generateItem } from '../item-generators';
import { isEnglishSkillPlannable, kindsForSkill } from '../item-planner';

const SKILL = 'en-lwb-place-sticker' as const;

const make = (seed: number, stage: number): PlaceStickerItem =>
  generateItem(
    SKILL,
    'place-sticker',
    1,
    lookWbUnitForStage(stage),
    mulberry32(seed),
  ) as PlaceStickerItem;

describe('place-sticker generator', () => {
  it('the workbook skill makes place-sticker items only, never planned by Leitner', () => {
    expect(kindsForSkill(SKILL)).toEqual(['place-sticker']);
    expect(isEnglishSkillPlannable(SKILL)).toBe(false);
  });

  it('is deterministic per seed and varies across seeds', () => {
    for (const seed of [1, 7, 42, 999]) expect(make(seed, 21)).toEqual(make(seed, 21));
    const distinct = new Set(Array.from({ length: 80 }, (_, i) => JSON.stringify(make(i, 21))));
    expect(distinct.size).toBeGreaterThan(40);
  });

  it('shows three stickers and three places with one written answer', () => {
    for (let seed = 0; seed < 300; seed++) {
      const item = make(seed, 21);
      expect(item.source).toBe('own');
      expect(item.skillId).toBe(SKILL);
      expect(item.stickers).toHaveLength(3);
      expect(item.places).toHaveLength(3);
      expect(new Set(item.stickers.map((s) => s.word)).size).toBe(3);
      expect(new Set(item.stickers.map((s) => s.picture)).size).toBe(3);
      expect(new Set(item.places.map((p) => p.phrase)).size).toBe(3);
      expect(new Set(item.places.map((p) => p.picture)).size).toBe(3);
      const scene = PLACE_STICKER_SCENES.find(
        (candidate) => placeStickerInstruction(candidate) === item.instruction,
      );
      expect(scene, item.instruction).toBeDefined();
      expect(item.stickers[item.answerSticker]?.word).toBe(scene?.sticker);
      expect(item.places[item.answerPlace]?.anchor).toBe(scene?.place.anchor);
      expect(item.places[item.answerPlace]?.phrase).toBe(
        `${scene?.place.relation} the ${scene?.place.anchor}`,
      );
    }
  });

  it('supports stages 2–21 only; the Starter stage throws a clear error', () => {
    const supported: number[] = [];
    for (let stage = 1; stage <= 21; stage++) {
      try {
        make(1, stage);
        supported.push(stage);
      } catch (e) {
        expect(String(e)).toMatch(/no place-sticker scene for workbook stage 1\b/);
      }
    }
    expect(supported).toEqual(Array.from({ length: 20 }, (_, i) => i + 2));
  });
});
