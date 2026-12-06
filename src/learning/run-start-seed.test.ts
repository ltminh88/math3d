import { describe, expect, it } from 'vitest';
import { createRunStartSeeds } from './run-start-seed';

describe('createRunStartSeeds', () => {
  it('the first start of a scope keeps the base seed', () => {
    const seeds = createRunStartSeeds(null);
    expect(seeds.seedFor('p1:cec:3:7', 7)).toBe(7);
    expect(seeds.seedFor('p1:lesson:25:0', 123456)).toBe(123456);
  });

  it('each further start of the same scope gets a new seed', () => {
    const seeds = createRunStartSeeds(null);
    const got = Array.from({ length: 10 }, () => seeds.seedFor('p1:cec:3:7', 7));
    expect(new Set(got).size).toBe(10);
  });

  it('scopes count apart: another scope still starts on its base seed', () => {
    const seeds = createRunStartSeeds(null);
    seeds.seedFor('p1:cec:3:7', 7);
    seeds.seedFor('p1:cec:3:7', 7);
    expect(seeds.seedFor('p1:cec:3:8', 8)).toBe(8);
    expect(seeds.seedFor('p2:cec:3:7', 7)).toBe(7);
  });

  it('is deterministic: two counters fed the same starts give the same seeds', () => {
    const a = createRunStartSeeds(null);
    const b = createRunStartSeeds(null);
    for (let i = 0; i < 5; i++) expect(a.seedFor('s', 3)).toBe(b.seedFor('s', 3));
  });

  it('every seed is an unsigned 32-bit integer', () => {
    const seeds = createRunStartSeeds(null);
    for (let i = 0; i < 20; i++) {
      const seed = seeds.seedFor('s', 0xffffffff);
      expect(Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff).toBe(true);
    }
  });
});
