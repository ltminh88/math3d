import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import {
  COLOR_BY_TEXT_SCENES,
  colorByTextSentence,
} from '../../content/look-wb/look-wb-color-by-text';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import type { ColorByTextItem } from '../../english-types';
import { generateItem } from '../item-generators';
import { isEnglishSkillPlannable, kindsForSkill } from '../item-planner';

const SKILL = 'en-lwb-color-by-text' as const;

const make = (seed: number, stage: number): ColorByTextItem =>
  generateItem(
    SKILL,
    'color-by-text',
    1,
    lookWbUnitForStage(stage),
    mulberry32(seed),
  ) as ColorByTextItem;

describe('color-by-text generator', () => {
  it('the workbook skill makes color-by-text items only, never planned by Leitner', () => {
    expect(kindsForSkill(SKILL)).toEqual(['color-by-text']);
    expect(isEnglishSkillPlannable(SKILL)).toBe(false);
  });

  it('is deterministic per seed and varies across seeds', () => {
    for (const seed of [1, 7, 42, 999]) expect(make(seed, 21)).toEqual(make(seed, 21));
    const distinct = new Set(Array.from({ length: 80 }, (_, i) => JSON.stringify(make(i, 21))));
    expect(distinct.size).toBeGreaterThan(40);
  });

  it('shows three colors and three objects with one written answer', () => {
    for (let seed = 0; seed < 300; seed++) {
      const item = make(seed, 21);
      expect(item.source).toBe('own');
      expect(item.skillId).toBe(SKILL);
      expect(item.colors).toHaveLength(3);
      expect(item.objects).toHaveLength(3);
      expect(new Set(item.colors.map((c) => c.word)).size).toBe(3);
      expect(new Set(item.colors.map((c) => c.picture)).size).toBe(3);
      expect(new Set(item.objects.map((o) => o.word)).size).toBe(3);
      expect(new Set(item.objects.map((o) => o.picture)).size).toBe(3);
      const scene = COLOR_BY_TEXT_SCENES.find(
        (candidate) => colorByTextSentence(candidate) === item.sentence,
      );
      expect(scene, item.sentence).toBeDefined();
      expect(item.colors[item.answerColor]?.word).toBe(scene?.color);
      expect(item.objects[item.answerObject]?.word).toBe(scene?.object);
    }
  });

  it('supports stages 2–21 only; the Starter stage throws a clear error', () => {
    const supported: number[] = [];
    for (let stage = 1; stage <= 21; stage++) {
      try {
        make(1, stage);
        supported.push(stage);
      } catch (e) {
        expect(String(e)).toMatch(/no color-by-text scene for workbook stage 1\b/);
      }
    }
    expect(supported).toEqual(Array.from({ length: 20 }, (_, i) => i + 2));
  });
});
