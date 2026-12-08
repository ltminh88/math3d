import { beforeAll, describe, expect, it } from 'vitest';
import { isSkillId, SKILL_CATALOG, skillEntry } from '../../src/learning/skill-catalog';
import type { SkillTier } from '../../src/learning/skill-tiers';
import { countSkill } from './pool-counting';
import { countShapes, REPEAT_SEED } from './repeat-metrics';
import { VARIETY_ALLOW, VARIETY_TODO } from './variety-floor-lists';

const MIN_SHAPES = 2;
const MIN_DISTINCT = 60;
const SHAPE_DRAWS = 1000;
const DISTINCT_DRAWS = 2000;
const TIERS: readonly SkillTier[] = [1, 2, 3];
const TODO_CEILING = 0; // M1: 70 → 62; M4: → 53; M5: → 48; M2: → 37; M3: → 27; M8: → 16; M7: → 8; M6: → 0.
const ALLOW_TIER_CEILING = 70;

interface Cell {
  readonly id: string;
  readonly tier: SkillTier;
  readonly shapes: number;
  readonly distinct: number;
}

const measure = (id: string, tier: SkillTier): Cell => ({
  id,
  tier,
  shapes: countShapes(id, tier, SHAPE_DRAWS, REPEAT_SEED),
  distinct: countSkill(id, tier, {
    draws: DISTINCT_DRAWS,
    trials: 0,
    stopAt: MIN_DISTINCT,
    seed: REPEAT_SEED,
  }).distinct,
});

const passes = (c: Cell): boolean => c.shapes >= MIN_SHAPES && c.distinct >= MIN_DISTINCT;
const exempt = (c: Cell): boolean => VARIETY_ALLOW[c.id]?.tiers.includes(c.tier) ?? false;
const describeCell = (c: Cell): string =>
  `${c.id} t${c.tier}: ${c.shapes} shapes, ${c.distinct} distinct`;
const todoIds = Object.values(VARIETY_TODO).flat();
const todo = new Set(todoIds);

describe('countSkill stopAt', () => {
  it('stops counting once the floor is reached and skips the repeat trials', () => {
    const capped = countSkill('add-sub-match', 1, { draws: 2000, trials: 0, stopAt: 60 });
    expect(capped.distinct).toBe(60);
    expect(capped.medianBeforeRepeat).toBeNull();
    expect(countSkill('add-sub-match', 1, { draws: 200, trials: 0 }).distinct).toBeGreaterThan(60);
  });

  it('reports the real count when the pool is smaller than the floor', () => {
    expect(countSkill('money-recognize', 1, { draws: 2000, trials: 0, stopAt: 60 }).distinct).toBe(
      4,
    );
  });
});

describe('math variety floor: 2 situations and 60 distinct questions per skill × tier', () => {
  let cells: Cell[] = [];
  beforeAll(() => {
    cells = SKILL_CATALOG.filter((s) => s.family !== 'english').flatMap((s) =>
      TIERS.map((tier) => measure(s.id, tier)),
    );
  }, 120000);

  it('measures every math skill at every tier', () => {
    expect(cells.length).toBe(161 * TIERS.length);
  });

  it('every skill × tier outside both lists meets the floor', () => {
    const failing = cells.filter((c) => !exempt(c) && !todo.has(c.id) && !passes(c));
    expect(failing.map(describeCell)).toEqual([]);
  });

  it('a pending skill that already meets the floor must leave VARIETY_TODO', () => {
    const done = todoIds.filter((id) =>
      cells.filter((c) => c.id === id && !exempt(c)).every(passes),
    );
    expect(done).toEqual([]);
  });

  it('an allow-listed tier that already meets the floor must leave VARIETY_ALLOW', () => {
    expect(cells.filter((c) => exempt(c) && passes(c)).map(describeCell)).toEqual([]);
  });

  it('the pending list and the allow-list only shrink', () => {
    expect(todoIds.length).toBeLessThanOrEqual(TODO_CEILING);
    const allowTiers = Object.values(VARIETY_ALLOW).reduce((n, e) => n + e.tiers.length, 0);
    expect(allowTiers).toBeLessThanOrEqual(ALLOW_TIER_CEILING);
  });
});

describe('variety floor lists', () => {
  it('no skill is both allow-listed and pending, and no pending id repeats', () => {
    expect(todoIds.filter((id) => id in VARIETY_ALLOW)).toEqual([]);
    expect(todoIds.length).toBe(todo.size);
  });

  it('every listed id is a real math skill', () => {
    const ids = [...todoIds, ...Object.keys(VARIETY_ALLOW)];
    expect(ids.filter((id) => !isSkillId(id) || skillEntry(id)?.family === 'english')).toEqual([]);
  });

  it('every allow entry names its tiers and a reason', () => {
    for (const [id, entry] of Object.entries(VARIETY_ALLOW)) {
      expect(entry.tiers.length, id).toBeGreaterThan(0);
      expect(new Set(entry.tiers).size, id).toBe(entry.tiers.length);
      expect(entry.reason.trim().length, id).toBeGreaterThan(10);
    }
  });
});
