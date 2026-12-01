// Box-threshold re-measure (R213): the 8 s box threshold is per step, so a
// child at 2–4 s/step now advances multi-step items instead of staying stuck
// at box 1. Measured 2026-12-01; numbers live in
// plans/261127-1620-question-variety-anti-repeat/reports/repeat-after-box-threshold.json.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { applyAttempt, newFactStat } from '../../src/learning/leitner-box';
import { hasGenerator } from '../../src/learning/lesson-planner';
import { mulberry32 } from '../../src/learning/seeded-rng';
import { SKILL_CATALOG } from '../../src/learning/skill-catalog';
import type { SkillTier } from '../../src/learning/skill-tiers';
import { itemForSkill } from '../../src/practice/item-for-skill';
import { playableSteps } from '../../src/reasoning/reasoning-step-answers';

const DRAWS = 100;
const SEED = 20261201;

interface Row {
  skill: string;
  tier: SkillTier;
  medianSteps: number;
  draws: number;
  /** Share of draws whose box advances for a clean first-try correct at this pace. */
  old: Record<string, number>;
  next: Record<string, number>;
}

const attempt = (steps: number | undefined, ms: number) =>
  applyAttempt(newFactStat(), {
    correct: true,
    firstTry: true,
    usedHint: false,
    ms,
    ...(steps === undefined ? {} : { steps }),
    sessionNo: 1,
    at: 1000,
  });

/** One sweep over every generated skill: median steps + advance share old vs new. */
function measure(): Row[] {
  const rows: Row[] = [];
  for (const { id, family } of SKILL_CATALOG) {
    if (family === 'english') continue;
    for (const tier of [1, 2, 3] as const) {
      if (!hasGenerator(`sk:${id}`)) continue;
      const rng = mulberry32(SEED + tier);
      const steps: number[] = [];
      for (let i = 0; i < DRAWS; i++) steps.push(playableSteps(itemForSkill(id, rng, tier)).length);
      const sorted = [...steps].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
      if (median < 3) continue;
      const row: Row = { skill: id, tier, medianSteps: median, draws: DRAWS, old: {}, next: {} };
      for (const perStepMs of [2000, 3000, 4000]) {
        let oldUp = 0;
        let newUp = 0;
        for (const s of steps) {
          if (attempt(undefined, s * perStepMs).box === 2) oldUp++;
          if (attempt(s, s * perStepMs).box === 2) newUp++;
        }
        row.old[`${perStepMs / 1000}s`] = oldUp / DRAWS;
        row.next[`${perStepMs / 1000}s`] = newUp / DRAWS;
      }
      rows.push(row);
    }
  }
  return rows;
}

describe('box-threshold advance (R213)', () => {
  it('frees the worst multi-step skills for a 3 s/step child', () => {
    // add-sub-column is always 5 steps, add-sub-bar-model-wp always 3 (M179).
    for (const [skill, steps] of [
      ['add-sub-column', 5],
      ['add-sub-bar-model-wp', 3],
    ] as const) {
      const rng = mulberry32(SEED);
      for (let i = 0; i < 20; i++) {
        const drawn = playableSteps(itemForSkill(skill, rng, 1)).length;
        expect(drawn).toBe(steps);
        // 3 s/step: 15 s / 9 s — stuck under the old 8 s, free under 8 s x steps.
        expect(attempt(undefined, drawn * 3000).box).toBe(1);
        expect(attempt(drawn, drawn * 3000).box).toBe(2);
      }
    }
  });
});

describe('box-threshold report', () => {
  const runReport = process.env.REPEAT_REPORT === '1';
  // A full sweep over the catalog is slow: skipped unless REPEAT_REPORT=1, never in CI.
  (runReport ? it : it.skip)(
    'writes repeat-after-box-threshold.json (REPEAT_REPORT=1)',
    () => {
      const rows = measure();
      for (const row of rows) {
        // Per-step time is what the new rule judges, so every draw advances
        // at 2–4 s/step; the old flat 8 s stuck most of them.
        for (const pace of ['2s', '3s', '4s']) expect(row.next[pace]).toBe(1);
        // A row whose draws split 2-step/3-step (num-order T1) advances
        // exactly half its draws under the old rule at 3 s/step.
        expect(row.old['3s']).toBeLessThanOrEqual(0.5);
      }
      console.log(
        `box threshold: ${rows.length} (skill, tier) rows at median >= 3 steps; ` +
          rows
            .map(
              (r) =>
                `${r.skill}@T${r.tier} ${r.medianSteps} steps old3s=${r.old['3s']} new3s=${r.next['3s']}`,
            )
            .join('; '),
      );
      const dir = join(process.cwd(), 'plans/261127-1620-question-variety-anti-repeat/reports');
      mkdirSync(dir, { recursive: true });
      writeFileSync(
        join(dir, 'repeat-after-box-threshold.json'),
        `${JSON.stringify({ measured: '2026-12-01', seed: SEED, draws: DRAWS, rows }, null, 2)}\n`,
      );
    },
    300000,
  );
});
