// The time a question allows for counting by touch: a second and a half for each thing of its
// picture, nothing for a question without things to touch and nothing for the other skills.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { SKILL_CATALOG } from '../learning/skill-catalog';
import { itemForSkill } from '../practice/item-for-skill';
import { countingMs, thingsToTouch } from './counting-time';
import { type Grade1Item, NO_PROMPT } from './grade1-item';
import { grade1ItemForSkill } from './grade1-item-for-skill';
import { GRADE1_ENTRIES } from './grade1-skill-entries';
import { isGrade1Scene } from './pictures/grade1-picture-registry';
import type { ThingsToCountScene } from './pictures/grade1-scenes';

const TIERS = [1, 2, 3] as const;
const SEEDS = [1, 2, 3, 7, 42, 2026];

const applesInRows = (count: number): ThingsToCountScene => ({
  kind: 'g1-things-to-count',
  thing: 'apple',
  count,
  layout: 'rows',
});
const question = (scene?: ThingsToCountScene): Grade1Item => ({
  skillId: 'g1-count-to-5',
  tier: 1,
  story: { key: 'howMany' },
  steps: [{ kind: 'number', prompt: NO_PROMPT, answer: scene?.count ?? 7 }],
  work: [],
  hints: [],
  ...(scene ? { scene } : {}),
});

describe('the time counting takes', () => {
  it('is a second and a half for each thing of the picture', () => {
    for (const count of [1, 5, 9, 20]) {
      expect(thingsToTouch(applesInRows(count))).toBe(count);
      expect(countingMs(question(applesInRows(count)))).toBe(count * 1500);
    }
  });

  it('counts the bundles and sticks left to touch: joined both, gone only what stays', () => {
    const bundles = (way: 'join' | 'gone') =>
      ({
        kind: 'g1-bundles',
        tens: 4,
        ones: 5,
        second: { tens: 3, ones: 2, way },
      }) as const;
    // Joining: 45 and 32 are both there to touch, seven bundles and seven sticks.
    expect(thingsToTouch(bundles('join'))).toBe(7 + 7);
    // Gone: the faded 32 cannot be touched; only the one bundle and three sticks that stay can.
    expect(thingsToTouch(bundles('gone'))).toBe(4 - 3 + (5 - 2));
    expect(thingsToTouch({ kind: 'g1-bundles', tens: 4, ones: 5 })).toBe(9);
  });

  it('is nothing for a question without a picture', () => {
    expect(countingMs(question())).toBe(0);
  });

  it('is found by the picture of every grade-1 skill', () => {
    for (const { id } of GRADE1_ENTRIES)
      for (const tier of TIERS)
        for (const seed of SEEDS) {
          const item = grade1ItemForSkill(id, mulberry32(seed), tier);
          const things = item.scene && isGrade1Scene(item.scene) ? thingsToTouch(item.scene) : 0;
          expect(countingMs(item), `${id} tier ${tier} seed ${seed}`).toBe(things * 1500);
        }
  });

  it('is nothing for every other skill of the game, with a picture or without', () => {
    let pictures = 0;
    for (const { id, family } of SKILL_CATALOG) {
      if (family === 'english') continue; // drawn by the English engine, not as an item of steps
      for (const tier of TIERS)
        for (const seed of SEEDS) {
          const item = itemForSkill(id, mulberry32(seed), tier);
          if (item.scene) pictures += 1;
          expect(countingMs(item), `${id} tier ${tier} seed ${seed}`).toBe(0);
        }
    }
    expect(pictures).toBeGreaterThan(100);
  });
});
