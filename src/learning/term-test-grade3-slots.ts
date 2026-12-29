// Grade-3 term-test slots: ten fixed areas over lessons 1-44 of the first book,
// five tier-1 questions, three tier-2 and two tier-3. Each slot draws one skill
// from its pool; narrow pools and forms that do not fit a test stay out. Pure
// data plus the review-lesson lookup — display words live with the test strings.
import { lessonByNumber } from './kntt-lesson-index';
import { skillEntry } from './skill-catalog';
import type { SkillTier } from './skill-tiers';

/** One term-test slot: an area, its fixed tier and the skills it may draw. */
export interface TermTestSlot {
  readonly area: string;
  readonly tier: SkillTier;
  readonly pool: readonly string[];
}

export const GRADE3_TERM_TEST_SLOTS: readonly TermTestSlot[] = Object.freeze([
  {
    area: 'numbers-1000',
    tier: 1,
    pool: [
      'num-read-write-1000',
      'num-place-value-1000',
      'num-compare-1000',
      'num-order-1000',
      'num-neighbors-1000',
      'num-sequence-1000',
    ],
  },
  {
    area: 'add-sub-1000',
    tier: 1,
    pool: [
      'add-sub-1000',
      'add-sub-mental-round',
      'add-sub-1000-wp',
      'unknown-add-sub',
      'unknown-add-sub-wp',
    ],
  },
  {
    area: 'tables',
    tier: 1,
    pool: [
      'table-facts-compare',
      'pattern-skip-count',
      'unknown-mul-div',
      'unknown-mul-div-wp',
      'mul-div-zero-one',
    ],
  },
  {
    area: 'unit-fractions',
    tier: 1,
    pool: ['fraction-pick-picture', 'fraction-of-set-number', 'fraction-wp'],
  },
  {
    area: 'geometry',
    tier: 1,
    pool: [
      'geo-shape-classify',
      'geo-shape-count',
      'geo-right-angle',
      'geo-count-right-angles',
      'geo-solid-identify',
      'geo-collinear',
      'geo-polyline-length',
      'geo-circle-parts',
    ],
  },
  {
    area: 'mul-div-100',
    tier: 2,
    pool: [
      'mul-2d-1d',
      'mul-2d-1d-wp',
      'div-2d-1d',
      'div-2d-1d-wp',
      'div-2d-1d-remainder',
      'div-rem-floor',
      'div-rem-ceil',
    ],
  },
  {
    area: 'measurement',
    tier: 2,
    pool: [
      'meas-len-convert',
      'meas-len-compare',
      'meas-len-order',
      'meas-len-choose-unit',
      'meas-len-mixed',
      'meas-len-add-sub',
      'meas-ruler-read',
      'meas-mm-convert',
      'meas-gram-calc',
      'meas-ml-calc',
      'meas-temperature-compare',
    ],
  },
  {
    area: 'mul-div-1000',
    tier: 2,
    pool: ['mul-3d-1d', 'mul-3d-1d-wp', 'div-3d-1d', 'div-3d-1d-remainder', 'div-reduce-times'],
  },
  {
    area: 'expressions',
    tier: 3,
    pool: [
      'expr-order',
      'expr-brackets',
      'expr-from-story',
      'wp-times-compare',
      'wp-difference-compare',
    ],
  },
  {
    area: 'two-step',
    tier: 3,
    pool: [
      'wp-times-then-add',
      'wp-times-then-sub',
      'wp-divide-then-add',
      'wp-divide-then-sub',
      'wp-more-less-then-total',
      'wp-unit-then-times',
      'times-more-vs-times',
    ],
  },
]);

/**
 * Skills with no single home lesson: the two table skills spread over the table
 * lessons review in the tables mixed-practice lesson, the zero/one skill only
 * sits in a mixed-practice lesson, and the polyline skill only sits in review
 * lessons, so it reviews in the later one.
 */
const REVIEW_EXCEPTIONS: Readonly<Record<string, number>> = {
  'table-facts-compare': 15,
  'pattern-skip-count': 15,
  'mul-div-zero-one': 8,
  'geo-polyline-length': 43,
};

/**
 * The lesson a missed skill reviews in: the earliest lesson in 1-44 that is not
 * mixed practice and is tagged with the skill, apart from the exceptions above.
 * Every returned lesson practises the skill. Throws for a skill with no such
 * lesson, which no pooled skill is.
 */
export function reviewLessonOf(skillId: string): number {
  const exception = REVIEW_EXCEPTIONS[skillId];
  if (exception !== undefined) return exception;
  const tagged = (skillEntry(skillId)?.lessons ?? [])
    .filter((ref) => ref.book === 1)
    .flatMap((ref) => ref.n)
    .filter((n) => n >= 1 && n <= 44)
    .sort((a, b) => a - b);
  const home = tagged.find((n) => lessonByNumber(n)?.kind !== 'mix');
  if (home === undefined) throw new Error(`reviewLessonOf: no review lesson for ${skillId}`);
  return home;
}
