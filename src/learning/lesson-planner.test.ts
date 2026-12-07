// Lesson planner (phase 05): a run is a list of fact keys for one lesson, weakest box
// first, round-robin. Oracles below are computed by hand from the catalog (phase 01),
// not by calling the helpers under test:
//   B25 = div-rem-floor, div-rem-ceil, choose-all-correct, tf-explain (catalog lines 36-37, 49-50)
//   B3  = unknown-add-sub + unknown-add-sub-wp (R8); B1 has the six number skills (phase 07); B2 has
//         the thirteen arithmetic skills (phase 09 + boost 1A + 2A + 3A); B7 reviews twelve geometry/measurement
//         skills (phase 21 + boost 1B); B14 = the six fraction skills (phase 12); B23/B26/B36/B37
//         have the mul/div arithmetic skills (phase 10)
//   B5  = tables [3]: 9 mul facts (3x2..3x10) + 9 div facts (6/3..30/3), plus
//         sk:pattern-skip-count (tagged 4, 5, 6, 9-12)
//   B44 = mix of [8, 15, 22, 29, 35, 40, 41, 42, 43]: facts (via B8) and skills (via B13/B15)
import { describe, expect, it } from 'vitest';
import { divFactsForTables, mulFactsForTables } from './curriculum-tables';
import type { FactKey } from './fact-key';
import { lessonByNumber, skillsOfLesson } from './kntt-lesson-index';
import type { FactStat } from './learning-types';
import { planLessonRun, plannableKeys } from './lesson-planner';
import { mulberry32 } from './seeded-rng';

const stat = (box: number, attempts = 1): FactStat => ({
  attempts,
  correct: attempts,
  totalMs: 1000,
  box,
  lastSeenSession: 1,
  lastSeenAt: 1000,
  streak: 0,
  fluent: false,
  errs: [],
});

const B25_SKILLS: readonly FactKey[] = [
  'sk:div-rem-floor',
  'sk:div-rem-ceil',
  'sk:choose-all-correct',
  'sk:tf-explain',
];

describe('planLessonRun', () => {
  it('B25 run uses only B25 skills', () => {
    const run = planLessonRun(25, {}, mulberry32(1));
    expect(run).toHaveLength(10);
    for (const key of run) expect(B25_SKILLS).toContain(key);
    expect(run).toContain('sk:div-rem-floor');
    expect(run).toContain('sk:div-rem-ceil');
    expect(run.every((k) => k.startsWith('sk:'))).toBe(true);
  });

  it('weakest box first', () => {
    const stats: Record<FactKey, FactStat> = {
      'sk:div-rem-floor': stat(5),
      'sk:div-rem-ceil': stat(1),
      'sk:choose-all-correct': stat(5),
      'sk:tf-explain': stat(5),
    };
    const run = planLessonRun(25, stats, mulberry32(2));
    expect(run[0]).toBe('sk:div-rem-ceil');
  });

  it('same box: least-recently-seen first (R174 tie-break)', () => {
    // All four keys in box 1: the two not seen since 1000 lead, then the
    // one seen at 3000, then the one seen at 5000. (The run is 10 items:
    // the 4 keys in order, then re-rolls — only the first 4
    // carry the order.)
    const stats: Record<FactKey, FactStat> = {
      'sk:div-rem-floor': { ...stat(1), lastSeenAt: 5000 },
      'sk:div-rem-ceil': { ...stat(1), lastSeenAt: 1000 },
      'sk:choose-all-correct': { ...stat(1), lastSeenAt: 3000 },
      'sk:tf-explain': { ...stat(1), lastSeenAt: 1000 },
    };
    const run = planLessonRun(25, stats, mulberry32(2));
    expect(run.slice(0, 2).sort()).toEqual(['sk:div-rem-ceil', 'sk:tf-explain']);
    expect(run[2]).toBe('sk:choose-all-correct');
    expect(run[3]).toBe('sk:div-rem-floor');
  });

  it('lower box still beats an older lastSeenAt', () => {
    // The box-1 key was just seen (5000); the box-2 key was never seen (0).
    // Box priority wins: the tie-break only applies inside one box.
    const stats: Record<FactKey, FactStat> = {
      'sk:div-rem-floor': { ...stat(1), lastSeenAt: 5000 },
      'sk:div-rem-ceil': { ...stat(2), lastSeenAt: 0 },
      'sk:choose-all-correct': { ...stat(5), lastSeenAt: 0 },
      'sk:tf-explain': { ...stat(5), lastSeenAt: 0 },
    };
    const run = planLessonRun(25, stats, mulberry32(2));
    expect(run[0]).toBe('sk:div-rem-floor');
    expect(run[1]).toBe('sk:div-rem-ceil');
  });

  it('tables run gives distinct facts, never the same question twice', () => {
    // B5 also carries sk:pattern-skip-count (tagged 4-12); it may appear once, but a
    // fact key never repeats.
    const run = planLessonRun(5, {}, mulberry32(3));
    expect(run).toHaveLength(10);
    const facts = run.filter((k) => k.startsWith('mul:') || k.startsWith('div:'));
    expect(new Set(facts).size).toBe(facts.length);
    const b5Keys = ['sk:pattern-skip-count', ...mulFactsForTables([3]), ...divFactsForTables([3])];
    for (const key of run) expect(b5Keys).toContain(key);
  });

  it('B44 mix spreads over its source lessons', () => {
    // Attribution via the public lesson table. The oracle is hand-decided from the
    // round-robin design, not computed by the planner: a 10-item run (Q38) has room
    // for one key from every source that has a plannable key, so it touches them all.
    const mixOf = [8, 15, 22, 29, 35, 40, 41, 42, 43];
    const sourceOf = (key: FactKey): number => {
      const src = mixOf.find((m) => skillsOfLesson(m).includes(key));
      if (src === undefined) throw new Error(`no source for ${key}`);
      return src;
    };
    const run = planLessonRun(44, {}, mulberry32(7));
    const sources = new Set(plannableKeys(44).map(sourceOf));
    expect(sources.size).toBeLessThanOrEqual(10);
    expect(run).toHaveLength(10);
    expect(new Set(run.map(sourceOf)).size).toBe(sources.size);
    expect(run.some((k) => k.startsWith('sk:'))).toBe(true);
  });

  it('landed lessons plan their skills; B7 reviews nine skills (phase 21 + boost 1B + Math P10 + grade-2 clock/calendar)', () => {
    // B7 plans its six review skills now that phase 21 tagged them (geometry
    // shape classify/count + solid identify, measurement ruler read — all
    // tier-1 easy, all learned before B7; TASK #2 dropped geo-right-angle and
    // meas-temperature, new grade-3 content), Math P10 added the polyline
    // and collinear-point skills, and Phase 5 moved the eight length-ladder
    // skills to B30 (the book teaches no length conversion in B7); the grade-2
    // clock and calendar reading skills also link here: ten items,
    // all nine skills plus one re-roll per run.
    const b7 = planLessonRun(7, {}, mulberry32(4));
    expect(b7).toHaveLength(10);
    expect(new Set(b7).size).toBe(9);
    for (const key of b7)
      expect([
        'sk:geo-shape-classify',
        'sk:geo-shape-count',
        'sk:geo-solid-identify',
        'sk:meas-ruler-read',
        'sk:clock-read-hour-half',
        'sk:clock-sang-chieu-24h',
        'sk:calendar-weekday',
        'sk:geo-polyline-length',
        'sk:geo-collinear',
      ]).toContain(key);
    // B14 plans its six fraction skills now that phase 12 landed them.
    const b14 = planLessonRun(14, {}, mulberry32(4));
    expect(b14).toHaveLength(10);
    expect(new Set(b14).size).toBe(6);
    expect(b14.every((k) => k.startsWith('sk:fraction-'))).toBe(true);
    // B66 plans its ten time skills now that phase 13 landed them (plus R37's set-clock).
    const b66 = planLessonRun(66, {}, mulberry32(4));
    expect(b66).toHaveLength(10);
    expect(new Set(b66).size).toBe(10);
    expect(
      b66.every((k) => /^(sk:clock-|sk:times-|sk:roman-|sk:months-|sk:calendar-|sk:time-)/.test(k)),
    ).toBe(true);
    // B47 has one time skill (roman-clock-hour) plus three number skills now that
    // phase 08 landed Roman numerals: ten items, the four unique, six re-rolls.
    const b47 = planLessonRun(47, {}, mulberry32(4));
    expect(b47).toHaveLength(10);
    expect(new Set(b47).size).toBe(4);
    expect(b47.every((k) => /^(sk:roman-|sk:number-to-roman)/.test(k))).toBe(true);
    // B48 plans its two rounding skills now that phase 08 landed them: ten items,
    // five rounds of the two.
    const b48 = planLessonRun(48, {}, mulberry32(4));
    expect(b48).toHaveLength(10);
    expect(new Set(b48).size).toBe(2);
    expect(b48.every((k) => k.startsWith('sk:round-'))).toBe(true);
    // B61 plans its three rounding skills now that phase 08 landed them: ten items,
    // round-robin over the three.
    const b61 = planLessonRun(61, {}, mulberry32(4));
    expect(b61).toHaveLength(10);
    expect(new Set(b61).size).toBe(3);
    expect(b61.every((k) => k.startsWith('sk:round-'))).toBe(true);
    // B68 plans its six money skills now that phase 14 landed them.
    const b68 = planLessonRun(68, {}, mulberry32(4));
    expect(b68).toHaveLength(10);
    expect(new Set(b68).size).toBe(6);
    expect(b68.every((k) => k.startsWith('sk:money-'))).toBe(true);
    // B69 mixes B66, B67 and B68: ten items, all time or money keys.
    const b69 = planLessonRun(69, {}, mulberry32(4));
    expect(b69).toHaveLength(10);
    expect(new Set(b69).size).toBe(10);
    expect(
      b69.every((k) =>
        /^(sk:clock-|sk:times-|sk:roman-|sk:months-|sk:calendar-|sk:money-|sk:time-)/.test(k),
      ),
    ).toBe(true);
    // B73 plans its five data table skills now that phase 15 landed them: ten items,
    // two rounds of the five.
    const b73 = planLessonRun(73, {}, mulberry32(4));
    expect(b73).toHaveLength(10);
    expect(new Set(b73).size).toBe(5);
    expect(b73.every((k) => /^(sk:tally-|sk:table-)/.test(k))).toBe(true);
    // B74 has two chance skills: ten items, five rounds of the two.
    const b74 = planLessonRun(74, {}, mulberry32(4));
    expect(b74).toHaveLength(10);
    expect(new Set(b74).size).toBe(2);
    expect(b74.every((k) => k.startsWith('sk:chance-'))).toBe(true);
    // B75 and B80 mix B73 and B74: ten items, all data keys.
    for (const n of [75, 80]) {
      const run = planLessonRun(n, {}, mulberry32(4));
      expect(run).toHaveLength(10);
      expect(run.every((k) => /^(sk:tally-|sk:table-|sk:chance-)/.test(k))).toBe(true);
    }
    // B2 plans its thirteen arithmetic skills (phase 09 + boost 1A + 2A + 3A).
    const b2 = planLessonRun(2, {}, mulberry32(4));
    expect(b2).toHaveLength(10);
    expect(new Set(b2).size).toBe(10);
    expect(b2.every((k) => /^(sk:add-|sk:sub-)/.test(k))).toBe(true);
    // B54/B55/B63/B64 plan their arithmetic skills each: ten items; B54 and
    // B63 have five distinct now that boost 3A added the bug-choice range
    // variants, B55 and B64 still four.
    const B54_SKILLS = [
      'sk:add-4digit',
      'sk:add-sub-10000-wp',
      'sk:add-sub-find-error',
      'sk:add-missing-digit',
      'sk:add-sub-10000-bug-choice',
    ] as const;
    const B55_SKILLS = [
      'sk:sub-4digit',
      'sk:add-sub-10000-wp',
      'sk:add-sub-find-error',
      'sk:add-missing-digit',
    ] as const;
    const B63_SKILLS = [
      'sk:add-5digit',
      'sk:add-sub-100000-wp',
      'sk:add-sub-find-error',
      'sk:add-missing-digit',
      'sk:add-sub-100000-bug-choice',
    ] as const;
    const B64_SKILLS = [
      'sk:sub-5digit',
      'sk:add-sub-100000-wp',
      'sk:add-sub-find-error',
      'sk:add-missing-digit',
    ] as const;
    for (const [n, skills, size] of [
      [54, B54_SKILLS, 5],
      [55, B55_SKILLS, 4],
      [63, B63_SKILLS, 5],
      [64, B64_SKILLS, 4],
    ] as const) {
      const run = planLessonRun(n, {}, mulberry32(4));
      expect(run).toHaveLength(10);
      expect(new Set(run).size).toBe(size);
      for (const key of run) expect(skills).toContain(key);
    }
    // B58/B65/B77 mix the 4-digit and 5-digit lessons: ten items (Q38); B58 and
    // B77 have at least ten skills in their pools, so ten distinct; B65 has six
    // (boost 3A added the 100 000 bug-choice range to B63), so six distinct.
    // B58's run mixes mul/div skills in with the add/sub ones; B65/B77 stay
    // add/sub only.
    for (const [n, distinct, pattern] of [
      [58, 10, /^(sk:add-|sk:sub-|sk:mul-|sk:div-|sk:geo-polyline-length$)/],
      [65, 6, /^(sk:add-|sk:sub-)/],
      [77, 10, /^(sk:add-|sk:sub-)/],
    ] as const) {
      const run = planLessonRun(n, {}, mulberry32(4));
      expect(run).toHaveLength(10);
      expect(new Set(run).size).toBe(distinct);
      expect(run.every((k) => pattern.test(k))).toBe(true);
    }
    // B23/B26/B36/B37 plan their mul/div arithmetic skills now that phase 10 landed them.
    const B23_SKILLS = ['sk:mul-2d-1d', 'sk:mul-tens-mental', 'sk:mul-2d-1d-wp'] as const;
    const B26_SKILLS = [
      'sk:div-2d-1d',
      'sk:div-2d-1d-remainder',
      'sk:div-tens-mental',
      'sk:div-2d-1d-wp',
      'sk:mul-div-find-error',
    ] as const;
    const B36_SKILLS = ['sk:mul-3d-1d', 'sk:mul-hundreds-mental', 'sk:mul-3d-1d-wp'] as const;
    const B37_SKILLS = [
      'sk:div-3d-1d',
      'sk:div-3d-1d-remainder',
      'sk:div-hundreds-mental',
      'sk:div-reduce-times',
      'sk:mul-div-find-error',
    ] as const;
    for (const [n, skills, distinct] of [
      [23, B23_SKILLS, 3],
      [26, B26_SKILLS, 5],
      [36, B36_SKILLS, 3],
      [37, B37_SKILLS, 5],
    ] as const) {
      const run = planLessonRun(n, {}, mulberry32(4));
      expect(run).toHaveLength(10);
      expect(new Set(run).size).toBe(distinct);
      for (const key of run) expect(skills).toContain(key);
    }
  });

  it('renderable filter excludes skills; none renderable means []', () => {
    const onlyCeil = planLessonRun(25, {}, mulberry32(5), {
      renderable: (k) => k === 'sk:div-rem-ceil',
    });
    expect(onlyCeil).toHaveLength(10); // one skill, at most 10 items (Q38)
    expect(onlyCeil.every((k) => k === 'sk:div-rem-ceil')).toBe(true);
    expect(planLessonRun(25, {}, mulberry32(5), { renderable: () => false })).toEqual([]);
  });

  it('one skill contributes at most 10 items; items opt is honoured', () => {
    expect(planLessonRun(25, {}, mulberry32(6), { items: 2 })).toHaveLength(2);
    // B3 now has two skills (R8); the renderable filter keeps one skill only.
    const one = planLessonRun(3, {}, mulberry32(6), {
      renderable: (k) => k === 'sk:unknown-add-sub',
    });
    expect(one).toHaveLength(10);
    expect(one.every((k) => k === 'sk:unknown-add-sub')).toBe(true);
  });

  it('two-skill lessons plan 10 items, 5 + 5, no repeated fact key (R8)', () => {
    // B3, B13, B31, B32, B33, B51 each have two skills now: five items of
    // each, round-robin, never a repeated fact. (B24 and B27 gained a third in
    // Math plan Phase 9, see below.)
    const two: Readonly<Record<number, readonly [FactKey, FactKey]>> = {
      3: ['sk:unknown-add-sub', 'sk:unknown-add-sub-wp'],
      13: ['sk:unknown-mul-div', 'sk:unknown-mul-div-wp'],
      31: ['sk:meas-gram', 'sk:meas-gram-calc'],
      32: ['sk:meas-ml', 'sk:meas-ml-calc'],
      33: ['sk:meas-temperature', 'sk:meas-temperature-compare'],
      51: ['sk:meas-area-count', 'sk:meas-area-equal'],
    };
    for (const [n, keys] of Object.entries(two)) {
      const run = planLessonRun(Number(n), {}, mulberry32(9));
      expect(run, `B${n}`).toHaveLength(10);
      for (const key of keys) {
        expect(
          run.filter((k) => k === key),
          `B${n} ${key}`,
        ).toHaveLength(5);
      }
      const facts = run.filter((k) => k.startsWith('mul:') || k.startsWith('div:'));
      expect(new Set(facts).size, `B${n}`).toBe(facts.length);
    }
  });

  it('B24 and B27 plan their three skills 4 + 3 + 3 (Math plan Phase 9, Q38)', () => {
    const three: Readonly<Record<number, readonly FactKey[]>> = {
      24: ['sk:wp-times-then-add', 'sk:wp-times-then-sub', 'sk:times-more-vs-times'],
      27: ['sk:wp-divide-then-add', 'sk:wp-divide-then-sub', 'sk:times-more-vs-times'],
    };
    for (const [n, keys] of Object.entries(three)) {
      const run = planLessonRun(Number(n), {}, mulberry32(9));
      expect(run, `B${n}`).toHaveLength(10);
      expect(keys.map((key) => run.filter((k) => k === key).length).sort(), `B${n}`).toEqual([
        3, 3, 4,
      ]);
    }
  });

  it('B16 plans its three skills 4 + 3 + 3 (Math P10 adds geo-collinear, Q38)', () => {
    const run = planLessonRun(16, {}, mulberry32(9));
    expect(run).toHaveLength(10);
    expect(
      ['sk:geo-midpoint', 'sk:geo-midpoint-length', 'sk:geo-collinear']
        .map((key) => run.filter((k) => k === key).length)
        .sort(),
    ).toEqual([3, 3, 4]);
  });

  it('mix run picks the weakest keys first, even from a late source group (B8, R25)', () => {
    // B8's measured state after perfect B1–B7 play (walkthrough report): only
    // B6's three table-4 facts sit at box 3; everything else is at box 4. The
    // old spread took one key per source group in order — 8 groups, 6 items —
    // so the B6 leftovers were picked 0 times in 20 runs and B8 starved at
    // 2 stars. A weakest-first run must contain all three.
    const stats: Record<FactKey, FactStat> = {};
    for (const k of skillsOfLesson(8)) stats[k] = stat(4);
    for (const k of ['mul:4x4', 'div:32/4', 'div:36/4'] as const) stats[k] = stat(3);
    const run = planLessonRun(8, stats, mulberry32(21));
    expect(run).toHaveLength(10);
    expect(run).toContain('mul:4x4');
    expect(run).toContain('div:32/4');
    expect(run).toContain('div:36/4');
  });

  it('every below-box-4 key of a wide mix is picked within a few runs (B8/B44/B79/B81, R25)', () => {
    // Same starvation shape, generalised: for each mix lesson with more than
    // 6 source groups, put three keys from the late groups (group index >= 6
    // in spread order — never reached by a 6-item run under the old spread)
    // at box 3 and everything else at box 4, then play perfectly (each picked
    // key rises one box) until every key is at box 4.
    for (const n of [8, 44, 79, 81]) {
      const lesson = lessonByNumber(n);
      if (!lesson) throw new Error(`no B${n}`);
      const keys = plannableKeys(n);
      const groups: FactKey[][] = [
        keys.filter((k) => !(lesson.mixOf ?? []).flatMap((m) => skillsOfLesson(m)).includes(k)),
      ];
      for (const m of lesson.mixOf ?? []) groups.push(skillsOfLesson(m));
      const groupOf = new Map<FactKey, number>();
      groups.forEach((g, i) => {
        for (const k of g) if (!groupOf.has(k)) groupOf.set(k, i);
      });
      const late = keys.filter((k) => (groupOf.get(k) ?? 0) >= 6).slice(0, 3);
      expect(late.length, `B${n} has late-group keys`).toBe(3);
      const stats: Record<FactKey, FactStat> = {};
      for (const k of keys) stats[k] = stat(4);
      for (const k of late) stats[k] = stat(3);
      let runs = 0;
      while (keys.some((k) => (stats[k]?.box ?? 1) < 4) && runs < 10) {
        const run = planLessonRun(n, stats, mulberry32(100 + runs));
        expect(run.length, `B${n} run ${runs + 1} plans items`).toBeGreaterThan(0);
        for (const k of new Set(run)) stats[k] = stat(Math.min(5, (stats[k]?.box ?? 1) + 1));
        runs += 1;
      }
      expect(
        keys.every((k) => (stats[k]?.box ?? 1) >= 4),
        `B${n}: all keys reach box 4`,
      ).toBe(true);
      expect(runs, `B${n} runs to finish`).toBeLessThanOrEqual(2);
    }
  });

  it('is deterministic per (seed, stats)', () => {
    const a = planLessonRun(25, {}, mulberry32(11));
    const b = planLessonRun(25, {}, mulberry32(11));
    expect(a).toEqual(b);
  });

  it('throws for an unknown lesson', () => {
    expect(() => planLessonRun(99, {}, mulberry32(1))).toThrow();
  });
});
