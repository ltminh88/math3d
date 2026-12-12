import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { drawOwned, hasOwner, pickOwner, type StorySpan } from './add-sub-story-contexts';

describe('add/sub story owner picking', () => {
  it('a named child owns a story of at most 40 things', () => {
    expect(pickOwner(mulberry32(1), { max: 40, holding: 3 })).toBeNull();
    expect(hasOwner({ max: 40, holding: 3 })).toBe(true);
  });

  it('offers only owners that would hold the stated amount', () => {
    for (let seed = 0; seed < 200; seed++) {
      const owner = pickOwner(mulberry32(seed), { max: 900, holding: 250 });
      expect(owner?.min, `seed ${seed}`).toBeLessThanOrEqual(250);
      expect(owner?.max, `seed ${seed}`).toBeGreaterThanOrEqual(900);
    }
  });

  it('no owner holds 12 of something and reaches 900', () => {
    expect(hasOwner({ max: 900, holding: 12 })).toBe(false);
    expect(hasOwner({ max: 900, holding: 150 }, 'buys')).toBe(false);
  });

  it('redraws until an owner fits', () => {
    const spans = [
      { max: 900, holding: 12 },
      { max: 900, holding: 150 },
      { max: 900, holding: 300 },
    ];
    let draws = 0;
    const next = (): StorySpan => {
      const span = spans[Math.min(draws, spans.length - 1)] ?? { max: 900, holding: 300 };
      draws += 1;
      return span;
    };
    const drawn = drawOwned(next, (span) => span);
    expect(drawn).toEqual({ max: 900, holding: 300 });
    expect(draws).toBe(3);
  });

  it('still names an owner for the largest number when no redraw fits', () => {
    for (const need of [undefined, 'buys', 'compares'] as const)
      for (let seed = 0; seed < 50; seed++) {
        const owner = pickOwner(mulberry32(seed), { max: 900, holding: 12 }, need);
        expect(owner?.max, `seed ${seed} ${need}`).toBeGreaterThanOrEqual(900);
        expect(owner?.min, `seed ${seed} ${need}`).toBeLessThanOrEqual(900);
      }
  });
});
