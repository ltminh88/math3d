// Grade-3 term-test slots: ten areas over lessons 1-44, tiers 5/3/2, pools wide
// enough for a fresh test each time, and a review lesson that really practises
// the skill the child missed. The review table below is copied by hand from the
// agreed slot table, never recomputed with the function under test.
import { describe, expect, it } from 'vitest';
import { itemSignature } from '../practice/item-fingerprint';
import { dialogRenderable, itemForSkill } from '../practice/item-for-skill';
import { skillsOfLesson } from './kntt-lesson-index';
import { mulberry32 } from './seeded-rng';
import { skillEntry } from './skill-catalog';
import { GRADE3_TERM_TEST_SLOTS, reviewLessonOf } from './term-test-grade3-slots';

/** Skills kept out of the pools: narrow pools and forms that do not fit a test. */
const EXCLUDED: readonly string[] = [
  'fraction-read',
  'fraction-shaded',
  'fraction-of-set-circle',
  'geo-midpoint',
  'geo-radius-diameter',
  'geo-solid-parts',
  'geo-midpoint-length',
  'mul-tens-mental',
  'div-tens-mental',
  'mul-hundreds-mental',
  'div-hundreds-mental',
  'meas-ml',
  'clock-read-hour-half',
  'clock-sang-chieu-24h',
  'calendar-weekday',
  'meas-kg-read',
  'pattern-add',
  'pattern-sub',
  'add-sub-find-error',
  'add-missing-digit',
  'add-sub-bug-choice',
  'add-sub-true-false',
  'add-sub-match',
  'add-sub-1000-chain',
  'add-sub-column',
  'choose-all-correct',
  'tf-explain',
  'expr-choose-sign',
];

/** Hand-copied skill -> review lesson for every skill in the pools. */
const REVIEW_LESSON: Readonly<Record<string, number>> = {
  'num-read-write-1000': 1,
  'num-place-value-1000': 1,
  'num-compare-1000': 1,
  'num-order-1000': 1,
  'num-neighbors-1000': 1,
  'num-sequence-1000': 1,
  'add-sub-1000': 2,
  'add-sub-mental-round': 2,
  'add-sub-1000-wp': 2,
  'unknown-add-sub': 3,
  'unknown-add-sub-wp': 3,
  'table-facts-compare': 15,
  'pattern-skip-count': 15,
  'unknown-mul-div': 13,
  'unknown-mul-div-wp': 13,
  'mul-div-zero-one': 8,
  'fraction-pick-picture': 14,
  'fraction-of-set-number': 14,
  'fraction-wp': 14,
  'geo-shape-classify': 19,
  'geo-shape-count': 19,
  'geo-right-angle': 18,
  'geo-count-right-angles': 18,
  'geo-solid-identify': 21,
  'geo-collinear': 16,
  'geo-polyline-length': 43,
  'geo-circle-parts': 17,
  'mul-2d-1d': 23,
  'mul-2d-1d-wp': 23,
  'div-2d-1d': 26,
  'div-2d-1d-wp': 26,
  'div-2d-1d-remainder': 26,
  'div-rem-floor': 25,
  'div-rem-ceil': 25,
  'meas-len-convert': 30,
  'meas-len-compare': 30,
  'meas-len-order': 30,
  'meas-len-choose-unit': 30,
  'meas-len-mixed': 30,
  'meas-len-add-sub': 30,
  'meas-ruler-read': 30,
  'meas-mm-convert': 30,
  'meas-gram-calc': 31,
  'meas-ml-calc': 32,
  'meas-temperature-compare': 33,
  'mul-3d-1d': 36,
  'mul-3d-1d-wp': 36,
  'div-3d-1d': 37,
  'div-3d-1d-remainder': 37,
  'div-reduce-times': 37,
  'expr-order': 38,
  'expr-brackets': 38,
  'expr-from-story': 38,
  'wp-times-compare': 39,
  'wp-difference-compare': 39,
  'wp-times-then-add': 24,
  'wp-times-then-sub': 24,
  'wp-divide-then-add': 27,
  'wp-divide-then-sub': 27,
  'wp-more-less-then-total': 28,
  'wp-unit-then-times': 28,
  'times-more-vs-times': 24,
};

const poolIds = GRADE3_TERM_TEST_SLOTS.flatMap((slot) => slot.pool);

describe('grade-3 term-test slots', () => {
  it('has ten areas at tiers 5/3/2 with at least the agreed pool sizes', () => {
    expect(GRADE3_TERM_TEST_SLOTS).toHaveLength(10);
    expect(GRADE3_TERM_TEST_SLOTS.map((slot) => slot.tier)).toEqual([1, 1, 1, 1, 1, 2, 2, 2, 3, 3]);
    // At least, not exactly: a later skill may join a pool without this
    // table being rewritten.
    const agreedSizes = [6, 5, 5, 3, 8, 7, 11, 5, 5, 7];
    GRADE3_TERM_TEST_SLOTS.forEach((slot, i) => {
      expect(slot.pool.length, slot.area).toBeGreaterThanOrEqual(agreedSizes[i] ?? 0);
    });
    const areas = GRADE3_TERM_TEST_SLOTS.map((slot) => slot.area);
    expect(new Set(areas).size).toBe(10);
    expect(areas.every((area) => area.trim().length > 0)).toBe(true);
  });

  it('never repeats a skill across slots and keeps excluded skills out', () => {
    expect(new Set(poolIds).size).toBe(poolIds.length);
    expect(poolIds.filter((id) => EXCLUDED.includes(id))).toEqual([]);
  });

  it('only pools real skills from lessons 1-44', () => {
    const inScope = new Set<string>();
    for (let n = 1; n <= 44; n++) for (const key of skillsOfLesson(n)) inScope.add(key);
    for (const id of poolIds) {
      expect(skillEntry(id), id).toBeDefined();
      expect(inScope.has(`sk:${id}`), id).toBe(true);
    }
  });

  it('every pooled skill draws renderable items, 60 distinct within 2000 draws', () => {
    for (const slot of GRADE3_TERM_TEST_SLOTS) {
      for (const id of slot.pool) {
        const rng = mulberry32(20261229);
        const seen = new Set<string>();
        for (let draw = 0; draw < 2000 && seen.size < 60; draw++) {
          const item = itemForSkill(id, rng, slot.tier);
          expect(item.skillId, id).toBe(id);
          expect(item.tier, id).toBe(slot.tier);
          expect(dialogRenderable(item), id).toBe(true);
          seen.add(itemSignature(item));
        }
        expect(seen.size, `${id} tier ${slot.tier}`).toBeGreaterThanOrEqual(60);
      }
    }
  });
});

describe('reviewLessonOf', () => {
  it('opens the hand-copied lesson for every skill in the table', () => {
    for (const id of Object.keys(REVIEW_LESSON)) {
      expect(poolIds, id).toContain(id);
      expect(reviewLessonOf(id), id).toBe(REVIEW_LESSON[id]);
    }
  });

  it('opens a lesson that really practises the missed skill', () => {
    for (const id of poolIds) {
      const lesson = reviewLessonOf(id);
      expect(lesson, id).toBeGreaterThanOrEqual(1);
      expect(lesson, id).toBeLessThanOrEqual(44);
      expect(skillsOfLesson(lesson), id).toContain(`sk:${id}`);
    }
  });

  it('keeps the hand-copied review lessons in every slot, in slot order', () => {
    // Hand-copied sets, contained not equal: two skills swapped between
    // slots change a set here even when every skill still reviews somewhere
    // sensible, and a later skill may add a lesson without a rewrite.
    const sets = GRADE3_TERM_TEST_SLOTS.map((slot) =>
      [...new Set(slot.pool.map((id) => reviewLessonOf(id)))].sort((a, b) => a - b),
    );
    const agreedSets: readonly (readonly number[])[] = [
      [1],
      [2, 3],
      [8, 13, 15],
      [14],
      [16, 17, 18, 19, 21, 43],
      [23, 25, 26],
      [30, 31, 32, 33],
      [36, 37],
      [38, 39],
      [24, 27, 28],
    ];
    sets.forEach((set, i) => {
      for (const lesson of agreedSets[i] ?? []) expect(set).toContain(lesson);
    });
  });

  it('keeps the four review exceptions', () => {
    expect(reviewLessonOf('table-facts-compare')).toBe(15);
    expect(reviewLessonOf('pattern-skip-count')).toBe(15);
    expect(reviewLessonOf('mul-div-zero-one')).toBe(8);
    expect(reviewLessonOf('geo-polyline-length')).toBe(43);
  });
});
