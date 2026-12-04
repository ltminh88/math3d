// Test-only: the independent oracle for the end-after / start-before forms of
// clock-elapsed-minutes (Toán P6). The realism bounds below are written out by hand
// (not imported from the generator), so a generator drifting to "ngủ trưa 5 phút" or a
// school lesson at 2 giờ sáng fails here.
import { expect } from 'vitest';
import type { SkillTier } from '../learning/skill-tiers';
import type { TimeItem } from './time-scene-types';
import { clockOf, stepValue } from './time-test-oracles';

type Period = 'morning' | 'noon' | 'afternoon';

interface Realism {
  readonly period: Period;
  /** Start time window, minutes after midnight (24 h). */
  readonly start: readonly [number, number];
  /** Duration window in minutes. */
  readonly n: readonly [number, number];
  /** Latest end that still fits the period word in the story ("Buổi chiều" ends by 18:00). */
  readonly endBy: number;
}

const at = (h: number, m = 0): number => h * 60 + m;

/** Real-world bounds per activity: afternoon covers the evening too (face + 12). */
export const ELAPSED_REALISM: Readonly<Record<string, Realism>> = {
  Cartoon: { period: 'afternoon', start: [at(18), at(19, 30)], n: [20, 30], endBy: at(21) },
  Lesson: { period: 'morning', start: [at(7), at(10, 30)], n: [35, 40], endBy: at(11, 59) },
  Homework: { period: 'afternoon', start: [at(19), at(20)], n: [30, 60], endBy: at(21) },
  Football: { period: 'afternoon', start: [at(16), at(17)], n: [45, 90], endBy: at(18) },
  Nap: { period: 'noon', start: [at(11, 30), at(12, 30)], n: [30, 60], endBy: at(13, 30) },
  Cooking: { period: 'afternoon', start: [at(16, 30), at(17, 30)], n: [30, 60], endBy: at(18) },
  CarTrip: { period: 'morning', start: [at(7), at(8, 30)], n: [60, 100], endBy: at(11, 59) },
  Lunch: { period: 'noon', start: [at(11), at(11, 45)], n: [20, 30], endBy: at(13, 30) },
};

/** The form and activity a story key names ("endNap" → end, Nap), or null for the legacy form. */
export function elapsedFormOf(item: TimeItem): { form: 'end' | 'start'; act: string } | null {
  const match = /^(end|start)([A-Z][A-Za-z]+)$/.exec(item.story.key);
  if (!match) return null;
  return { form: match[1] as 'end' | 'start', act: match[2] as string };
}

/** A face time read in the activity's period, as minutes after midnight. */
function to24(period: Period, h: number, m: number): number {
  if (period === 'morning') return at(h, m);
  if (period === 'afternoon') return at(h === 12 ? 12 : h + 12, m);
  return at(h >= 11 ? h : h + 12, m);
}

/** The 12-hour face minutes (1:00 = 60 .. 12:59 = 779) of a 24-hour time. */
const face = (t: number): number => {
  const h = Math.floor(t / 60) % 12 || 12;
  return h * 60 + (t % 60);
};

/** Checks one end-after / start-before item; returns the start and end (24 h minutes). */
export function checkElapsedForm(item: TimeItem, tier: SkillTier): { s: number; e: number } {
  const kind = elapsedFormOf(item);
  if (!kind) throw new Error(`not an end/start form: ${item.story.key}`);
  const real = ELAPSED_REALISM[kind.act];
  expect(real, `realism row for ${kind.act}`).toBeDefined();
  if (!real) throw new Error('unreachable');
  const clock = clockOf(item);
  expect(clock.endH, 'one clock only').toBeUndefined();
  const n = Number(item.story.params?.n);
  expect(n % 5).toBe(0);
  expect(n).toBeGreaterThanOrEqual(real.n[0]);
  expect(n).toBeLessThanOrEqual(real.n[1]);
  const shown = to24(real.period, clock.h, clock.m);
  const s = kind.form === 'end' ? shown : shown - n;
  const e = s + n;
  expect(s, `${item.story.key} start window`).toBeGreaterThanOrEqual(real.start[0]);
  expect(s, `${item.story.key} start window`).toBeLessThanOrEqual(real.start[1]);
  expect(e, `${item.story.key} ends inside its period`).toBeLessThanOrEqual(real.endBy);
  const answer = kind.form === 'end' ? e : s;
  const step = item.steps[0];
  expect(step?.prompt.key).toBe(kind.form === 'end' ? 'askEndTime' : 'askStartTime');
  expect(stepValue(step)).toBe(face(answer));
  if (tier === 1) {
    expect(n).toBeLessThanOrEqual(60);
    expect((s % 60) + n, 'T1 stays inside the hour').toBeLessThan(60);
  } else {
    expect(n).toBeLessThanOrEqual(tier === 2 ? 60 : 100);
    expect((s % 60) + n, 'T2+ crosses the hour').toBeGreaterThanOrEqual(60);
  }
  if (step?.kind !== 'choice') throw new Error('needs a choice step');
  const faceShown = face(shown);
  for (const o of step.options) {
    const h = Number(o.label.params?.h);
    expect(h >= 1 && h <= 12, `${item.story.key}: option hour ${h} is on the face`).toBe(true);
    const value = h * 60 + Number(o.label.params?.mm);
    expect(value, `${item.story.key}: an option repeats the clock`).not.toBe(faceShown);
  }
  expect(step.options.filter((o) => o.correct)).toHaveLength(1);
  // n = 30 makes both traps the same time: either tag may carry it.
  const trapTags = new Set(['wrong-inverse', 'elapsed-hour']);
  const traps = step.options
    .filter((x) => x.misconception !== undefined && trapTags.has(x.misconception))
    .map((x) => Number(x.label.params?.h) * 60 + Number(x.label.params?.mm));
  const wrongWay = kind.form === 'end' ? s - n : e + n;
  expect(traps, 'the wrong-way trap is offered').toContain(face(wrongWay));
  if (tier > 1 && n !== 60) {
    const noCarry = kind.form === 'end' ? e - 60 : s + 60;
    expect(traps, 'the hour-not-carried trap is offered').toContain(face(noCarry));
  }
  return { s, e };
}
