// Lesson coverage (phase 21, strict): every practicable lesson passes — ≥1 of its
// skills already has a generator. The phase-02 escape hatch (a lesson passed when
// all its skills sat in families with no generator yet, or when it had no skills
// at all) is gone: all families generate now, and all 81 lessons are practicable.
import { describe, expect, it } from 'vitest';
import { ARITHMETIC_SKILLS } from '../arithmetic/arithmetic-item-for-skill';
import { DATA_SKILLS } from '../data/data-item-for-skill';
import { FRACTION_SKILLS } from '../fractions/fraction-item-for-skill';
import { GEOMETRY_SKILLS, POINT_PATH_SKILLS } from '../geometry/geometry-item-for-skill';
import { LENGTH_SKILLS } from '../measurement/length-item-for-skill';
import { MEASUREMENT_SKILLS } from '../measurement/measurement-item-for-skill';
import { MONEY_SKILLS } from '../money/money-item-for-skill';
import { NUMBER_SKILLS } from '../numbers/number-item-for-skill';
import { itemForSkill } from '../practice/item-for-skill';
import { REASONING_SKILLS } from '../reasoning/reasoning-item-for-skill';
import { TIME_SKILLS } from '../time/time-item-for-skill';
import type { FactKey } from './fact-key';
import { ALL_LESSONS, skillsOfLesson } from './kntt-lesson-index';
import { mulberry32 } from './seeded-rng';
import { type SkillFamily, skillEntry } from './skill-catalog';

/** The reasoning module generates six legacy families; take the ids of one family. */
const byFamily = (family: SkillFamily, ids: readonly string[]): readonly string[] =>
  ids.filter((id) => skillEntry(id)?.family === family);

/** Skill ids with a generator, per family (empty = the family phase has not landed). */
const GENERATORS_BY_FAMILY: Readonly<Record<SkillFamily, readonly string[]>> = {
  'word-problem': byFamily('word-problem', REASONING_SKILLS),
  remainder: byFamily('remainder', REASONING_SKILLS),
  unknown: byFamily('unknown', REASONING_SKILLS),
  pattern: byFamily('pattern', REASONING_SKILLS),
  expression: byFamily('expression', REASONING_SKILLS),
  logic: byFamily('logic', REASONING_SKILLS),
  geometry: [...GEOMETRY_SKILLS, ...POINT_PATH_SKILLS],
  // Boost, Phase 1B: the length-ladder ids generate too (own dispatcher).
  measurement: [...MEASUREMENT_SKILLS, ...LENGTH_SKILLS],
  number: NUMBER_SKILLS,
  arithmetic: ARITHMETIC_SKILLS,
  fraction: FRACTION_SKILLS,
  time: TIME_SKILLS,
  money: MONEY_SKILLS,
  data: DATA_SKILLS,
  // English items come from the island engine (1B), never the lesson planner.
  english: [],
};

/**
 * True when the fact key already has a generator: table facts always do (the fact pools
 * exist); a skill does when its family generated it.
 */
function hasGenerator(key: FactKey): boolean {
  if (key.startsWith('mul:') || key.startsWith('div:')) return true;
  const family = skillEntry(key.slice(3))?.family;
  return family !== undefined && GENERATORS_BY_FAMILY[family].includes(key.slice(3));
}

/** True when the family has not generated any skill yet (kept for the test below). */
function familyHasNoGenerator(family: SkillFamily): boolean {
  return GENERATORS_BY_FAMILY[family].length === 0;
}

/**
 * A practicable lesson passes when ≥1 skill has a generator. No escape hatch: a
 * lesson with no skills at all does not pass.
 */
function lessonPasses(keys: readonly FactKey[]): boolean {
  return keys.some(hasGenerator);
}

describe('lesson coverage (phase 21 strict)', () => {
  it('every practicable lesson passes', () => {
    for (const lesson of ALL_LESSONS.filter((l) => l.practicable)) {
      expect(lessonPasses(skillsOfLesson(lesson.n)), `B${lesson.n}`).toBe(true);
    }
  });

  it('table facts and generated skills have a generator; unknown ids do not', () => {
    expect(hasGenerator('mul:2x3')).toBe(true);
    expect(hasGenerator('div:10/2')).toBe(true);
    expect(hasGenerator('sk:div-rem-floor')).toBe(true);
    expect(hasGenerator('sk:geo-midpoint')).toBe(true);
    expect(hasGenerator('sk:not-a-skill')).toBe(false);
  });

  it('no new family is left without a generator (arithmetic landed in phase 09)', () => {
    for (const family of [
      'word-problem',
      'geometry',
      'measurement',
      'number',
      'arithmetic',
      'fraction',
      'time',
      'money',
      'data',
    ] as const)
      expect(familyHasNoGenerator(family)).toBe(false);
  });

  it('a lesson with no skills does not pass (no escape hatch)', () => {
    expect(lessonPasses([])).toBe(false);
    expect(lessonPasses(skillsOfLesson(1))).toBe(true); // B1: six skills, all generated (phase 07)
    expect(lessonPasses(skillsOfLesson(7))).toBe(true); // B7: nine review skills (phase 21 + boost 1B + P10 + grade-2 clock/calendar)
  });
});

/**
 * Skills the Math "đủ dạng bài" plan (P1–P11) gave new question forms. Each form has its own
 * story key or step prompt (decision M5), so distinct frames over tiers 1–3 count forms. A skill may drop
 * below two forms only through this allow-list, with the reason next to it.
 */
const PLAN_FORM_SKILLS: readonly string[] = [
  ...['add-4digit', 'sub-4digit', 'add-5digit', 'sub-5digit'],
  ...['meas-gram', 'meas-gram-calc', 'meas-ml', 'meas-ml-calc', 'meas-temperature'],
  ...['meas-len-add-sub', 'meas-ruler-read', 'meas-perimeter-rect', 'meas-area-square'],
  ...['clock-read-5min', 'clock-read-minute', 'time-set-clock', 'clock-elapsed-minutes'],
  'time-unit-convert',
  ...['num-read-write-10000', 'num-read-write-100000', 'num-compare-10000'],
  ...['num-compare-100000', 'num-place-value-10000', 'num-expand-100000'],
  ...['mul-div-zero-one', 'table-facts-compare', 'times-more-vs-times', 'expr-choose-sign'],
  ...['expr-order', 'expr-brackets', 'mul-3d-1d', 'div-3d-1d', 'mul-4d-1d', 'div-4d-1d'],
  ...['mul-5d-1d', 'div-5d-1d', 'geo-polyline-length', 'geo-collinear'],
  ...['geo-solid-identify', 'geo-shape-classify', 'geo-radius-diameter', 'meas-area-count'],
];
const ONE_FORM_ALLOWED: Readonly<Record<string, string>> = {};

function formCount(skillId: string): number {
  const rng = mulberry32(20261205);
  const keys = new Set<string>();
  for (const tier of [1, 2, 3] as const)
    for (let i = 0; i < 400; i++) {
      const item = itemForSkill(skillId, rng, tier);
      keys.add([item.story.key, ...item.steps.map((s) => `${s.kind}:${s.prompt.key}`)].join('|'));
    }
  return keys.size;
}

describe('form count (Math plan Phase 12)', () => {
  it('every skill the plan touched keeps at least two forms', () => {
    for (const id of PLAN_FORM_SKILLS) {
      expect(skillEntry(id), id).toBeDefined();
      if (id in ONE_FORM_ALLOWED) continue;
      expect(formCount(id), id).toBeGreaterThanOrEqual(2);
    }
  });

  it('counts a single-form skill as one form, so a lost form would fail the check above', () => {
    expect(formCount('roman-to-number')).toBe(1);
    expect(formCount('mul-thousands-mental')).toBe(1);
  });
});
