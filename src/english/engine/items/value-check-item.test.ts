import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import { VALUE_CHECK_SCENES, valueCheckPrompt } from '../../content/look-wb/look-wb-value-check';
import type { ValueCheckItem } from '../../english-types';
import { generateItem } from '../item-generators';
import { isEnglishSkillPlannable, kindsForSkill } from '../item-planner';

const SKILL = 'en-lwb-value-check' as const;

const make = (seed: number, stage: number): ValueCheckItem =>
  generateItem(
    SKILL,
    'value-check',
    1,
    lookWbUnitForStage(stage),
    mulberry32(seed),
  ) as ValueCheckItem;

describe('value-check generator', () => {
  it('the workbook skill makes value-check items only, never planned by Leitner', () => {
    expect(kindsForSkill(SKILL)).toEqual(['value-check']);
    expect(isEnglishSkillPlannable(SKILL)).toBe(false);
  });

  it('is deterministic per seed and varies across seeds', () => {
    for (const seed of [1, 7, 42, 999]) expect(make(seed, 21)).toEqual(make(seed, 21));
    const distinct = new Set(Array.from({ length: 80 }, (_, i) => JSON.stringify(make(i, 21))));
    expect(distinct.size).toBeGreaterThan(40);
  });

  it('shows three drawn scenes with one written answer', () => {
    for (let seed = 0; seed < 300; seed++) {
      const item = make(seed, 21);
      expect(item.source).toBe('own');
      expect(item.skillId).toBe(SKILL);
      expect(item.options).toHaveLength(3);
      expect(new Set(item.options.map((o) => o.word)).size).toBe(3);
      expect(new Set(item.options.map((o) => o.picture)).size).toBe(3);
      const scene = VALUE_CHECK_SCENES.find(
        (candidate) =>
          valueCheckPrompt(candidate) === item.prompt &&
          candidate.options[0].picture === item.options[item.answer]?.picture,
      );
      expect(scene, item.prompt).toBeDefined();
      expect(item.value).toBe(scene?.value);
      expect(item.hint).toBe(scene?.hint);
    }
  });

  it('supports stages 2–21 only; the Starter stage throws a clear error', () => {
    const supported: number[] = [];
    for (let stage = 1; stage <= 21; stage++) {
      try {
        make(1, stage);
        supported.push(stage);
      } catch (e) {
        expect(String(e)).toMatch(/no value-check scene for workbook stage 1\b/);
      }
    }
    expect(supported).toEqual(Array.from({ length: 20 }, (_, i) => i + 2));
  });
});
