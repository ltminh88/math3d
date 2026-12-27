import { describe, expect, it } from 'vitest';
import { grade1ItemForSkill } from '../grade1/grade1-item-for-skill';
import type { ThingsToCountScene } from '../grade1/pictures/grade1-scenes';
import { mulberry32 } from '../learning/seeded-rng';
import { itemFingerprint } from './item-fingerprint';

describe('a question whose picture strews its things', () => {
  const item = grade1ItemForSkill('g1-count-to-5', mulberry32(4), 2);
  const scene = item.scene as ThingsToCountScene;

  it('is the same question when they lie elsewhere', () => {
    const elsewhere = { ...item, scene: { ...scene, seed: (scene.seed ?? 0) + 1 } };
    expect(itemFingerprint(elsewhere)).toBe(itemFingerprint(item));
  });

  it('is another one when there are more of them, or other things', () => {
    for (const change of [{ count: scene.count + 1 }, { thing: 'star' as const }]) {
      const other = { ...item, scene: { ...scene, ...change } };
      expect(itemFingerprint(other)).not.toBe(itemFingerprint(item));
    }
  });
});
