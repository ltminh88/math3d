// A run's skill draw (no-repeat plan, phase 02): around `seen`, the previous
// run of the scope and this run's shown items. No previous run = the old draw.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { drawFreshItem } from './fresh-item-draw';
import { itemFingerprint } from './item-fingerprint';
import { itemForSkill } from './item-for-skill';
import { drawRunItem } from './run-item-draw';

const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);

/** Every distinct fingerprint a skill draws at a tier (2000 draws), sorted. */
function poolOf(id: string, tier: SkillTier): number[] {
  const rng = mulberry32(20261113);
  const fps = new Set<number>();
  for (let i = 0; i < 2000; i++) fps.add(itemFingerprint(itemForSkill(id, rng, tier)));
  return [...fps].sort((a, b) => a - b);
}

describe('drawRunItem', () => {
  it('with no previous run it is exactly the old draw (same item, same next rng value)', () => {
    const recognize = poolOf('money-recognize', 1);
    const cases: [string, SkillTier, number[], number[]][] = [
      ['money-recognize', 1, recognize, recognize.slice(0, 1)],
      ['money-recognize', 1, [], recognize.slice(0, 3)],
      ['mul-tens-mental', 1, [], []],
      ['add-sub-1000', 1, [1, 2, 3], [4]],
    ];
    for (const [id, tier, seen, shown] of cases)
      for (const seed of SEEDS) {
        const a = mulberry32(seed);
        const b = mulberry32(seed);
        expect(drawRunItem(id, b, tier, seen, [], shown)).toEqual(
          drawFreshItem(id, a, tier, [...seen, ...shown]),
        );
        expect(b()).toBe(a());
      }
  });

  it('a first look that lands outside both runs keeps the old draw (same tries, same rng)', () => {
    const [a, b, c, d] = poolOf('money-recognize', 1) as [number, number, number, number];
    const seen = [a, b, c, d];
    const previous = [7];
    for (const seed of SEEDS) {
      const old = mulberry32(seed);
      const now = mulberry32(seed);
      const expected = drawFreshItem('money-recognize', old, 1, [...seen, ...previous]);
      expect(drawRunItem('money-recognize', now, 1, seen, previous, [])).toEqual(expected);
      expect(now()).toBe(old());
    }
  });

  it('money-recognize (pool 4): the item neither run showed comes before the previous run', () => {
    const [a, b, c, d] = poolOf('money-recognize', 1) as [number, number, number, number];
    for (const seed of SEEDS) {
      const item = drawRunItem('money-recognize', mulberry32(seed), 1, [a, b, c, d], [a, b], [c]);
      expect(itemFingerprint(item), `seed ${seed}`).toBe(d);
    }
  });

  it('a small pool whose every item the two runs showed reuses the previous run, never this run', () => {
    const [a, b, c, d] = poolOf('money-recognize', 1) as [number, number, number, number];
    for (const seed of SEEDS) {
      const item = drawRunItem('money-recognize', mulberry32(seed), 1, [], [a, b], [c, d]);
      expect([a, b], `seed ${seed}`).toContain(itemFingerprint(item));
    }
  });
});
