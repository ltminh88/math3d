# Fix: replay shows the same questions

Branch `reviewer/fix-replay-same-questions` (from origin/main c38bde6f).

## Root cause (confirmed by failing tests)

A. Re-entry without a recorded round. The English planner was seeded with
`learning.sessionNo` (= `sessionCount + 1`), and a lesson run with
`lessonSeed(lesson, profile, totalAttempts)`. Both only move once a run commits,
and a run left before the first answer commits nothing — so the next start
dealt the very same plan. RED: 8 starts of CEC 1 / CEC 3 / Look 1 at one
session number all opened on one skill/kind (`expected 1 to be greater than 1`);
5 lesson-25 starts at 0 attempts gave 1 seed and 1 plan.

B. Daily English item ignored anti-repeat. `mountEnglishDailyItem` called
`generateItem` with the day-seeded run rng and no `seen`, and its outcome had no
`seenFingerprint`, so the same day showed the same item and nothing was stored.
RED: second same-day draw had the same fingerprint (CEC and Look skill);
`englishDailyOutcome(...).seenFingerprint` was `undefined`; the step passed no
`seen` to the item.

## Fix

- `src/learning/run-start-seed.ts` (new): in-memory start counter per scope.
  First start of a scope returns the old base seed unchanged; each further start
  mixes the start count in. Deterministic (no Math.random/time).
- `level-host-ports.ts`: `learning.runSeed` = counter seed for
  `profile:level:stage:sessionNo`; `level-types.ts`: optional `runSeed`;
  `english-run.ts`: planner seed `runSeed ?? sessionNo`.
- `lesson-practice.ts`: `lessonStartSeed` (counter over `lessonSeed`), used by
  `startLessonRun`.
- `english-daily-item-draw.ts` (new): kind draw + `freshEnglishItem` against
  `seen`; `english-daily-item.ts` takes `seen`, returns the fingerprint, stamps
  `seenFingerprint` on the outcome (`english-daily-outcome.ts`);
  `practice-run-english-step.ts` passes stored `seen` + `run.shown` and pushes
  the shown fingerprint.
- No stored data shape, save code, scoring or reward change. E2 `seen` draw untouched.

## Tests (new; RED on assertion, then GREEN)

- `src/learning/run-start-seed.test.ts`
- `src/ui/english/english-run-reentry.test.ts`
- `src/ui/lesson-practice-reentry.test.ts`
- `src/ui/english/english-daily-item-draw.test.ts`
- `src/ui/practice-run-english-step-seen.test.ts`

Existing tests that pin seeds/sequences — none edited, all still green because
the first start keeps the old seed: `english-run.test.ts` (sessionNo 2),
`english-run-seen.test.ts`, `english-run-reward-policy.test.ts`,
`lesson-practice.test.ts`, e2e `lesson-practice.spec.ts`, `add-sub-column.spec.ts`.

## Verification

See the commit's hand-off report for commands and exit codes.

## Open

- Follow-up commit: the counter now persists in localStorage under
  `math3d.runStarts` (scope → count, newest 200 scopes kept), so a closed and
  reopened app still gets a new plan. Read/write are wrapped; blocked or
  throwing storage falls back to the in-memory count. Only a scope never
  started on this device keeps the old seed. Not in save codes or the store
  snapshot. Tests: `src/learning/run-start-seed-storage.test.ts` (reload,
  throwing storage, corrupt value, cap trimming).
- `english-run.ts` (336 lines) and `english-daily-item.ts` (232) were already
  over 200 lines; this change does not grow them.
