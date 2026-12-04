import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import { PICTURE_STORIES } from '../../content/look-wb/look-wb-picture-stories';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import type { NumberPicturesItem } from '../../english-types';
import { generateItem } from '../item-generators';
import { isEnglishSkillPlannable, kindsForSkill } from '../item-planner';

const SKILL = 'en-lwb-picture-order' as const;

const make = (seed: number, stage: number): NumberPicturesItem =>
  generateItem(
    SKILL,
    'number-pictures',
    1,
    lookWbUnitForStage(stage),
    mulberry32(seed),
  ) as NumberPicturesItem;

const inStoryOrder = (item: NumberPicturesItem): string[] =>
  item.order.map((i) => item.pictures[i] as string);

const isDescription = (item: NumberPicturesItem): boolean =>
  (item.lines[0] as string).startsWith('First ');

describe('number-pictures generator', () => {
  it('the workbook skill makes number-pictures items only, never planned by Leitner', () => {
    expect(kindsForSkill(SKILL)).toEqual(['number-pictures']);
    expect(kindsForSkill('en-lwb-true-false')).toEqual(['true-false']);
    expect(isEnglishSkillPlannable(SKILL)).toBe(false);
  });

  it('is deterministic per seed and varies across seeds', () => {
    for (const seed of [1, 7, 42, 999]) expect(make(seed, 21)).toEqual(make(seed, 21));
    const distinct = new Set(Array.from({ length: 60 }, (_, i) => JSON.stringify(make(i, 21))));
    expect(distinct.size).toBeGreaterThan(40);
  });

  it('shows 3–4 different pictures with a full, valid answer order', () => {
    for (let seed = 0; seed < 300; seed++) {
      const item = make(seed, 21);
      expect(item.source).toBe('own');
      expect(item.skillId).toBe(SKILL);
      expect(item.pictures.length).toBeGreaterThanOrEqual(3);
      expect(item.pictures.length).toBeLessThanOrEqual(4);
      expect(new Set(item.pictures).size).toBe(item.pictures.length);
      expect([...item.order].sort()).toEqual(item.pictures.map((_, i) => i));
    }
  });

  it('never shows the pictures already in story order', () => {
    for (let seed = 0; seed < 300; seed++) {
      const item = make(seed, 21);
      expect(item.order).not.toEqual(item.pictures.map((_, i) => i));
    }
  });

  it('the answer order is the story order of one written story', () => {
    for (let seed = 0; seed < 200; seed++) {
      const item = make(seed, 21);
      const story = PICTURE_STORIES.find(
        (s) =>
          JSON.stringify(s.steps.map((step) => lookWordByName(step.word)?.picture)) ===
          JSON.stringify(inStoryOrder(item)),
      );
      expect(story, item.lines.join(' / ')).toBeDefined();
      const steps = story?.steps ?? [];
      if (isDescription(item)) {
        expect(item.lines.length).toBe(steps.length - 1);
        expect(item.lines.slice(1).every((l) => l.startsWith('Then '))).toBe(true);
      } else {
        expect(item.lines).toEqual(steps.map((step) => step.line));
      }
    }
  });

  it('plays both variants: the story lines and the "First …, then …" description', () => {
    const variants = new Set<boolean>();
    for (let seed = 0; seed < 100; seed++) variants.add(isDescription(make(seed, 21)));
    expect([...variants].sort()).toEqual([false, true]);
  });

  it('a description joins the steps as one sentence each, "we" lower-case after its start', () => {
    const described = Array.from({ length: 300 }, (_, s) => make(s, 21)).filter(isDescription);
    expect(described.some((item) => /^First we /.test(item.lines[0] as string))).toBe(true);
    for (const item of described) {
      const [first, ...rest] = item.lines as string[];
      expect(first).toMatch(/^First (I|we) [^,]+, then (I|we) [^,]+\.$/);
      for (const line of rest) expect(line).toMatch(/^Then (I|we) [^,]+\.$/);
      expect(item.lines.join(' ')).not.toMatch(/ We /);
    }
  });

  it('lessons 1–4 (stages up to 7) keep to 3 pictures and 3 lines; later lessons also tell 4', () => {
    for (const stage of [6, 7]) {
      for (let seed = 0; seed < 100; seed++) {
        const item = make(seed, stage);
        expect(item.pictures).toHaveLength(3);
        expect(item.lines.length).toBeLessThanOrEqual(3);
      }
    }
    const later = new Set(Array.from({ length: 200 }, (_, s) => make(s, 12).pictures.length));
    expect([...later].sort()).toEqual([3, 4]);
  });

  it('a stage plays only stories whose words it has taught', () => {
    for (const stage of [6, 9, 12, 15, 17, 21]) {
      const allowed = PICTURE_STORIES.filter((s) => s.minStage <= stage).map((s) =>
        JSON.stringify(s.steps.map((step) => lookWordByName(step.word)?.picture)),
      );
      const seen = new Set<string>();
      for (let seed = 0; seed < 200; seed++) {
        const shown = JSON.stringify(inStoryOrder(make(seed, stage)));
        expect(allowed, `stage ${stage}`).toContain(shown);
        seen.add(shown);
      }
      const playable = PICTURE_STORIES.filter(
        (s) => s.minStage <= stage && (stage > 7 || s.steps.length === 3),
      );
      expect(seen.size, `stage ${stage}`).toBe(playable.length);
    }
  });

  it('supports stages 6–21 only; an earlier stage throws a clear error', () => {
    const supported: number[] = [];
    for (let stage = 1; stage <= 21; stage++) {
      try {
        make(1, stage);
        supported.push(stage);
      } catch (e) {
        expect(String(e)).toMatch(new RegExp(`no picture story for workbook stage ${stage}\\b`));
      }
    }
    expect(supported).toEqual(Array.from({ length: 16 }, (_, i) => i + 6));
  });
});
