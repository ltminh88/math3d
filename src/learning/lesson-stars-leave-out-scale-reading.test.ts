// Reading a kilogram scale joined lesson 7 after children had already earned its stars. The
// question is asked there, but it must not count for the stars: a finished lesson would fall
// back to none until the child had met the new question.
import { describe, expect, it } from 'vitest';
import type { FactKey } from './fact-key';
import { skillsOfLesson } from './kntt-lesson-index';
import type { FactStat } from './learning-types';
import { planLessonRun } from './lesson-planner';
import { lessonStars, nextLesson, topicProgress } from './lesson-progress';
import { mulberry32 } from './seeded-rng';

const SCALE: FactKey = 'sk:meas-kg-read';

const stat = (box: number): FactStat => ({
  attempts: 1,
  correct: 1,
  totalMs: 1000,
  box,
  lastSeenSession: 1,
  lastSeenAt: 1000,
  streak: 0,
  fluent: false,
  errs: [],
});

/** Everything the lesson asked before the scale came, each at `box`. */
const finishedBefore = (lesson: number, box: number): Record<FactKey, FactStat> =>
  Object.fromEntries(
    skillsOfLesson(lesson)
      .filter((key) => key !== SCALE)
      .map((key) => [key, stat(box)]),
  );

describe('the stars of a lesson that asks to read a kilogram scale', () => {
  // Lesson 7 teaches it; 8 and 44 are reviews that ask everything lesson 7 asks.
  it.each([7, 8, 44])('lesson %i keeps the stars earned before the question came', (lesson) => {
    expect(skillsOfLesson(lesson)).toContain(SCALE);
    expect(lessonStars(lesson, finishedBefore(lesson, 5))).toBe(3);
    expect(lessonStars(lesson, finishedBefore(lesson, 3))).toBe(2);
    expect(lessonStars(lesson, finishedBefore(lesson, 1))).toBe(1);
  });

  it('a slip on the scale takes no star away', () => {
    const stats = { ...finishedBefore(7, 5), [SCALE]: stat(1) };
    expect(lessonStars(7, stats)).toBe(3);
  });

  it('the scale alone earns no star, and every other question still counts', () => {
    expect(lessonStars(7, { [SCALE]: stat(5) })).toBe(0);
    const others = skillsOfLesson(7).filter((key) => key !== SCALE);
    expect(others.length).toBeGreaterThan(5);
    for (const one of others) {
      const stats = { ...finishedBefore(7, 5), [SCALE]: stat(5), [one]: stat(2) };
      expect(lessonStars(7, stats), one).toBe(1);
    }
  });

  it('a finished lesson 7 is neither offered next nor missing from its topic', () => {
    const first: Record<FactKey, FactStat> = {};
    for (let lesson = 1; lesson <= 7; lesson += 1) Object.assign(first, finishedBefore(lesson, 5));
    expect(nextLesson(first)).not.toBe(7);
    const { completed } = topicProgress(1, first);
    expect(completed).toBeGreaterThanOrEqual(7);
  });

  it('is still asked in lesson 7', () => {
    expect(planLessonRun(7, {}, mulberry32(4))).toContain(SCALE);
  });
});
