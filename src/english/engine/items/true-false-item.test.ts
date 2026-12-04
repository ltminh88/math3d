import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import { lookWbUnitForStage } from '../../content/look-wb/look-wb-units';
import type { TrueFalseItem } from '../../english-types';
import { generateItem } from '../item-generators';
import { isEnglishSkillPlannable, kindsForSkill } from '../item-planner';
import {
  TRUE_FALSE_COLORS,
  TRUE_FALSE_NUMBERS,
  TRUE_FALSE_OBJECTS,
  trueFalsePair,
} from './true-false-item';

const SKILL = 'en-lwb-true-false' as const;
const unit = lookWbUnitForStage(1);

const make = (seed: number): TrueFalseItem =>
  generateItem(SKILL, 'true-false', 1, unit, mulberry32(seed)) as TrueFalseItem;

const words = (sentence: string): string[] => sentence.replace(/[.!?]$/, '').split(' ');

describe('true-false generator', () => {
  it('the workbook skill makes true-false items only', () => {
    expect(kindsForSkill(SKILL)).toEqual(['true-false']);
  });

  it('plays only from a workbook script, never from the Leitner planner or its stickers', () => {
    expect(isEnglishSkillPlannable(SKILL)).toBe(false);
  });

  it('is deterministic per seed', () => {
    for (const seed of [1, 7, 42, 999]) expect(make(seed)).toEqual(make(seed));
    const distinct = new Set(Array.from({ length: 50 }, (_, i) => JSON.stringify(make(i))));
    expect(distinct.size).toBeGreaterThan(30);
  });

  it('answers true 40–60% of the time over 400 seeds', () => {
    let trues = 0;
    for (let seed = 0; seed < 400; seed++) if (make(seed).answer) trues += 1;
    expect(trues / 400).toBeGreaterThanOrEqual(0.4);
    expect(trues / 400).toBeLessThanOrEqual(0.6);
  });

  it('shows 1–4 pictures, both the one-picture and the scene variant', () => {
    const counts = new Set<number>();
    for (let seed = 0; seed < 300; seed++) {
      const item = make(seed);
      expect(item.pictures.length).toBeGreaterThanOrEqual(1);
      expect(item.pictures.length).toBeLessThanOrEqual(4);
      expect(item.source).toBe('own');
      expect(item.skillId).toBe(SKILL);
      counts.add(item.pictures.length);
    }
    expect(counts.has(1)).toBe(true);
    expect([...counts].some((n) => n > 1)).toBe(true);
  });

  it('the false sentence differs from the true one by exactly one visible word', () => {
    const visible = new Set<string>([
      ...TRUE_FALSE_COLORS,
      ...TRUE_FALSE_NUMBERS,
      ...TRUE_FALSE_OBJECTS.flatMap((o) => [o.word, o.plural]),
    ]);
    const variants = new Set<string>();
    for (let seed = 0; seed < 300; seed++) {
      const pair = trueFalsePair(mulberry32(seed));
      variants.add(pair.template);
      const a = words(pair.trueSentence);
      const b = words(pair.falseSentence);
      expect(a).toHaveLength(b.length);
      const diff = a.map((_, i) => i).filter((i) => a[i] !== b[i]);
      expect(diff, `${pair.trueSentence} / ${pair.falseSentence}`).toHaveLength(1);
      const i = diff[0] as number;
      expect(visible.has(a[i] as string)).toBe(true);
      expect(visible.has(b[i] as string)).toBe(true);
    }
    expect([...variants].sort()).toEqual(['color', 'count', 'find', 'object']);
  });

  it('the item carries the true or the false sentence to match its answer', () => {
    for (let seed = 0; seed < 100; seed++) {
      const pair = trueFalsePair(mulberry32(seed));
      const item = make(seed);
      expect(item.pictures).toEqual(pair.pictures);
      expect(item.sentence).toBe(item.answer ? pair.trueSentence : pair.falseSentence);
    }
  });

  it('a count scene shows as many pictures as its true number says', () => {
    const NUMBER_VALUE: Record<string, number> = { two: 2, three: 3, four: 4 };
    for (let seed = 0; seed < 300; seed++) {
      const pair = trueFalsePair(mulberry32(seed));
      if (pair.template !== 'count') continue;
      const n = words(pair.trueSentence)[2] as string;
      expect(pair.pictures).toHaveLength(NUMBER_VALUE[n] as number);
      expect(new Set(pair.pictures).size).toBe(1);
    }
  });

  it('a find scene shows three different objects and names one of them only when true', () => {
    for (let seed = 0; seed < 300; seed++) {
      const pair = trueFalsePair(mulberry32(seed));
      if (pair.template !== 'find') continue;
      expect(pair.pictures).toHaveLength(3);
      expect(new Set(pair.pictures).size).toBe(3);
      const named = (s: string) => lookWordByName(words(s)[2] as string)?.picture;
      expect(pair.pictures).toContain(named(pair.trueSentence));
      expect(pair.pictures).not.toContain(named(pair.falseSentence));
    }
  });

  it('uses LOOK word-bank words and pictures only, each picture distinct', () => {
    expect(TRUE_FALSE_COLORS).not.toContain('white');
    const pictures = new Set<string>();
    for (const word of [...TRUE_FALSE_COLORS, ...TRUE_FALSE_NUMBERS]) {
      expect(lookWordByName(word), word).toBeDefined();
    }
    for (const object of TRUE_FALSE_OBJECTS) {
      const bank = lookWordByName(object.word);
      expect(bank?.picture, object.word).toBeTruthy();
      expect(object.plural).toBe(`${object.word}s`);
      expect(/^[aeiou]/.test(object.word)).toBe(false);
      pictures.add(bank?.picture as string);
    }
    expect(pictures.size).toBe(TRUE_FALSE_OBJECTS.length);
  });
});
