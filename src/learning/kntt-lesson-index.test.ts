import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, lessonByNumber, skillsOfLesson, topicsInOrder } from './kntt-lesson-index';
import { SKILL_CATALOG } from './skill-catalog';

describe('KNTT lesson table', () => {
  it('has 81 rows, n = 1..81 contiguous', () => {
    expect(ALL_LESSONS).toHaveLength(81);
    expect(ALL_LESSONS.map((l) => l.n)).toEqual(Array.from({ length: 81 }, (_, i) => i + 1));
  });

  it('splits 44 tap 1 / 37 tap 2', () => {
    expect(ALL_LESSONS.filter((l) => l.book === 1)).toHaveLength(44);
    expect(ALL_LESSONS.filter((l) => l.book === 2)).toHaveLength(37);
    expect(ALL_LESSONS.slice(0, 44).every((l) => l.book === 1)).toBe(true);
    expect(ALL_LESSONS.slice(44).every((l) => l.book === 2)).toBe(true);
  });

  it('topic ids are non-decreasing and cover 1..16', () => {
    const topics = ALL_LESSONS.map((l) => l.topic);
    topics.reduce((prev, t) => {
      expect(t).toBeGreaterThanOrEqual(prev);
      return t;
    });
    expect(new Set(topics).size).toBe(16);
  });

  it('titles are paraphrased short (vi <= 40 chars, en present)', () => {
    for (const l of ALL_LESSONS) {
      expect(l.titleVi.length, `B${l.n} titleVi`).toBeLessThanOrEqual(40);
      expect(l.titleVi.length, `B${l.n} titleVi`).toBeGreaterThan(0);
      expect(l.titleEn.length, `B${l.n} titleEn`).toBeGreaterThan(0);
    }
  });

  it('tables lessons carry tables, mix lessons carry mixOf, skills lessons carry neither', () => {
    for (const l of ALL_LESSONS) {
      if (l.kind === 'tables') {
        expect(l.tables?.length, `B${l.n}`).toBeGreaterThan(0);
        expect(l.mixOf, `B${l.n}`).toBeUndefined();
      } else if (l.kind === 'mix') {
        expect(l.mixOf, `B${l.n}`).toBeDefined();
        expect(l.tables, `B${l.n}`).toBeUndefined();
      } else {
        expect(l.tables, `B${l.n}`).toBeUndefined();
        expect(l.mixOf, `B${l.n}`).toBeUndefined();
      }
    }
  });

  it('every mixOf points to earlier lessons; only B7 mixes nothing', () => {
    for (const l of ALL_LESSONS) {
      for (const m of l.mixOf ?? []) expect(m, `B${l.n} mixOf ${m}`).toBeLessThan(l.n);
    }
    expect(
      ALL_LESSONS.filter((l) => l.kind === 'mix' && (l.mixOf?.length ?? 0) === 0).map((l) => l.n),
    ).toEqual([7]);
  });

  it('every lesson is practicable (B7 reviews since phase 21)', () => {
    expect(ALL_LESSONS.filter((l) => !l.practicable).map((l) => l.n)).toEqual([]);
  });

  it('every legacy skill lesson exists in the table', () => {
    for (const s of SKILL_CATALOG) {
      for (const ref of s.lessons) {
        for (const n of ref.n) {
          const row = ALL_LESSONS.find((l) => l.n === n);
          expect(row, `${s.id} B${n}`).toBeDefined();
          expect(row?.book, `${s.id} B${n}`).toBe(ref.book);
        }
      }
    }
  });
});

describe('skillsOfLesson', () => {
  it('answers div-rem-floor for B25 (phase requirement)', () => {
    expect(skillsOfLesson(25)).toEqual([
      'sk:div-rem-floor',
      'sk:div-rem-ceil',
      'sk:choose-all-correct',
      'sk:tf-explain',
    ]);
  });

  it('returns table facts plus its own skills for B4', () => {
    const keys = skillsOfLesson(4);
    // sk:pattern-skip-count + sk:table-facts-compare (Math P8) + 35 facts (mul:2x5 deduped)
    expect(keys).toHaveLength(37);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain('sk:pattern-skip-count');
    expect(keys).toContain('sk:table-facts-compare');
    expect(keys).toContain('mul:2x5');
    expect(keys).toContain('div:10/2');
    expect(keys).toContain('div:50/5');
  });

  it('returns its own skills plus the union of mixOf for B8', () => {
    const keys = skillsOfLesson(8);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain('sk:pattern-add');
    expect(keys).toContain('sk:pattern-sub');
    expect(keys).toContain('sk:pattern-skip-count');
    expect(keys).toContain('sk:unknown-add-sub');
    expect(keys).toContain('mul:2x3');
  });

  it('B7 yields its nine review skills (phase 21 + boost 1B + Math P10 + grade-2 clock/calendar)', () => {
    // B7 is a grade-2 review, so it uses only what a child learned before B7:
    // shape classify/count, solid identify, ruler read — all tier-1 easy.
    // geo-right-angle (B18) and meas-temperature (B33) are new grade-3
    // content (TASK #2). pattern-skip-count stays tables-only (phase-12
    // legacy fix). Math P10 adds the polyline length and three-collinear-
    // points skills (grade-2 review). The eight length-ladder skills
    // (m/dm/cm/mm, D1: whole numbers <= 1000, m<->mm from ladder L2) lived
    // here under boost 1B and moved to B30 in Math plan Phase 5 (M4): B7 has
    // no length-conversion exercises, and B35/B79 reach B30 through `mixOf`.
    // The grade-2 clock and calendar reading (owner-approved after the P12 audit) also link here
    // from B66; reading a kg scale has no form yet.
    expect(skillsOfLesson(7)).toEqual([
      'sk:geo-shape-classify',
      'sk:geo-shape-count',
      'sk:geo-solid-identify',
      'sk:meas-ruler-read',
      'sk:clock-read-hour-half',
      'sk:clock-sang-chieu-24h',
      'sk:calendar-weekday',
      'sk:geo-polyline-length',
      'sk:geo-collinear',
    ]);
    for (const id of ['clock-read-hour-half', 'clock-sang-chieu-24h', 'calendar-weekday'])
      expect(skillsOfLesson(66), id).toContain(`sk:${id}`);
    for (const id of ['clock-read-5min', 'clock-read-minute', 'calendar-days-between'])
      expect(skillsOfLesson(7), id).not.toContain(`sk:${id}`);
  });

  it('Math P8: the 0/1 rules in B8, the table-fact forms in B4/B10/B12 and B15 through its mix', () => {
    for (const n of [8, 44]) expect(skillsOfLesson(n), `B${n}`).toContain('sk:mul-div-zero-one');
    for (const n of [4, 10, 12, 15, 41, 44])
      expect(skillsOfLesson(n), `B${n}`).toContain('sk:table-facts-compare');
    for (const n of [5, 6, 9, 11]) {
      expect(skillsOfLesson(n), `B${n}`).not.toContain('sk:table-facts-compare');
      expect(skillsOfLesson(n), `B${n}`).not.toContain('sk:mul-div-zero-one');
    }
  });

  it('Math P9: gấp/giảm in B24 + B27 (B29 through its mix), choose-sign in B42/B78', () => {
    for (const n of [24, 27, 29])
      expect(skillsOfLesson(n), `B${n}`).toContain('sk:times-more-vs-times');
    for (const n of [23, 25, 38])
      expect(skillsOfLesson(n), `B${n}`).not.toContain('sk:times-more-vs-times');
    expect(skillsOfLesson(27)).not.toContain('sk:div-reduce-times');
    expect(skillsOfLesson(37)).toContain('sk:div-reduce-times');
    for (const n of [42, 78]) expect(skillsOfLesson(n), `B${n}`).toContain('sk:expr-choose-sign');
    for (const n of [38, 40, 77])
      expect(skillsOfLesson(n), `B${n}`).not.toContain('sk:expr-choose-sign');
  });

  it('Math P10: polyline in B7/B8/B43/B58 (not B28), collinear in B7/B8/B16/B22/B79', () => {
    for (const n of [7, 8, 43, 58])
      expect(skillsOfLesson(n), `B${n}`).toContain('sk:geo-polyline-length');
    expect(skillsOfLesson(28)).not.toContain('sk:geo-polyline-length');
    for (const n of [7, 8, 16, 22, 79])
      expect(skillsOfLesson(n), `B${n}`).toContain('sk:geo-collinear');
  });

  it('B30 lists the length ladder; B35 and B79 reach it through mixOf (Math Phase 5)', () => {
    for (const id of [
      'meas-len-ladder',
      'meas-len-convert',
      'meas-len-convert-far',
      'meas-len-compare',
      'meas-len-order',
      'meas-len-choose-unit',
      'meas-len-mixed',
      'meas-len-add-sub',
    ]) {
      expect(skillsOfLesson(30)).toContain(`sk:${id}`);
      expect(skillsOfLesson(35)).toContain(`sk:${id}`);
      expect(skillsOfLesson(79)).toContain(`sk:${id}`);
      expect(skillsOfLesson(7)).not.toContain(`sk:${id}`);
    }
  });

  it('Toán P6: time-unit-convert in B66/B67/B69; B79 reviews the clock through mixOf(66)', () => {
    for (const n of [66, 67, 69, 79])
      expect(skillsOfLesson(n), `B${n}`).toContain('sk:time-unit-convert');
    for (const id of ['clock-read-5min', 'clock-elapsed-minutes', 'time-set-clock'])
      expect(skillsOfLesson(79)).toContain(`sk:${id}`);
  });

  it('no catalog skill is orphaned: every skill appears in at least one practicable lesson', () => {
    for (const s of SKILL_CATALOG) {
      // English skills live on the island, outside the 81 math lessons.
      if (s.family === 'english') continue;
      const found = ALL_LESSONS.some(
        (l) => l.practicable && skillsOfLesson(l.n).includes(`sk:${s.id}`),
      );
      expect(found, s.id).toBe(true);
    }
  });

  it('returns geometry skills for the B22 review', () => {
    expect(skillsOfLesson(22)).toContain('sk:geo-midpoint');
    expect(skillsOfLesson(43)).toContain('sk:geo-midpoint');
    expect(skillsOfLesson(43)).toContain('sk:meas-gram');
  });

  it('returns the six numbers-to-1000 skills for B1 (phase 07)', () => {
    expect(skillsOfLesson(1)).toEqual([
      'sk:num-read-write-1000',
      'sk:num-place-value-1000',
      'sk:num-neighbors-1000',
      'sk:num-compare-1000',
      'sk:num-order-1000',
      'sk:num-sequence-1000',
    ]);
  });

  it('returns the thirteen arithmetic skills for B2 (phase 09 + boost 1A + 2A + 3A)', () => {
    expect(skillsOfLesson(2)).toEqual([
      'sk:add-sub-mental-round',
      'sk:add-sub-1000',
      'sk:add-sub-1000-wp',
      'sk:add-sub-1000-chain',
      'sk:add-sub-find-error',
      'sk:add-missing-digit',
      'sk:add-sub-bug-choice',
      'sk:add-sub-true-false',
      'sk:add-sub-compare-estimate',
      'sk:add-sub-number-line',
      'sk:add-sub-bar-model-wp',
      'sk:add-sub-column',
      'sk:add-sub-match',
    ]);
  });

  it('returns the mul/div arithmetic skills for B23/B26/B36/B37 (phase 10)', () => {
    expect(skillsOfLesson(23)).toEqual(['sk:mul-2d-1d', 'sk:mul-tens-mental', 'sk:mul-2d-1d-wp']);
    expect(skillsOfLesson(26)).toEqual([
      'sk:div-2d-1d',
      'sk:div-2d-1d-remainder',
      'sk:div-tens-mental',
      'sk:div-2d-1d-wp',
      'sk:mul-div-find-error',
    ]);
    expect(skillsOfLesson(36)).toEqual([
      'sk:mul-3d-1d',
      'sk:mul-hundreds-mental',
      'sk:mul-3d-1d-wp',
    ]);
    expect(skillsOfLesson(37)).toEqual([
      'sk:div-3d-1d',
      'sk:div-3d-1d-remainder',
      'sk:div-hundreds-mental',
      'sk:div-reduce-times',
      'sk:mul-div-find-error',
    ]);
  });

  it('throws for unknown lesson numbers', () => {
    expect(() => skillsOfLesson(0)).toThrow();
    expect(() => skillsOfLesson(82)).toThrow();
  });
});

describe('topicsInOrder', () => {
  it('returns the 16 topics in order with vi/en names', () => {
    const topics = topicsInOrder();
    expect(topics.map((t) => t.id)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    for (const t of topics) {
      expect(t.nameVi.length).toBeGreaterThan(0);
      expect(t.nameEn.length).toBeGreaterThan(0);
    }
  });
});

describe('lessonByNumber', () => {
  it('finds a row by number and returns undefined otherwise', () => {
    expect(lessonByNumber(25)?.book).toBe(1);
    expect(lessonByNumber(81)?.book).toBe(2);
    expect(lessonByNumber(0)).toBeUndefined();
    expect(lessonByNumber(82)).toBeUndefined();
  });
});
