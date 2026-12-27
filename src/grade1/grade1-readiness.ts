// Which stages of grade-1 maths may reach a child: only the ones listed ready. Until one is, the
// child's page shows no maths at all. Test builds (vitest, the browser specs) may open every stage
// that has questions through `globalThis.__MATH1_READY__ = true`, or shut them all with `false`; a
// production build inlines MODE as 'production', so a page script that sets it changes nothing.
import { GRADE1_READY_STAGES, GRADE1_STAGES } from './grade1-stages';

declare global {
  var __MATH1_READY__: unknown;
}

export interface Grade1ReadinessEnv {
  readonly mode: string;
  readonly override: unknown;
}

const currentEnv = (): Grade1ReadinessEnv => ({
  mode: import.meta.env.MODE,
  override: globalThis.__MATH1_READY__,
});

export function grade1StageReady(stage: number, env: Grade1ReadinessEnv = currentEnv()): boolean {
  const written = GRADE1_STAGES.some((row) => row.stage === stage);
  const forced = env.mode === 'test' && typeof env.override === 'boolean';
  return written && (forced ? env.override === true : GRADE1_READY_STAGES.includes(stage));
}

/** The last stage a child can reach; 0 while there is none. */
export function lastReadyGrade1Stage(env: Grade1ReadinessEnv = currentEnv()): number {
  return GRADE1_STAGES.reduce(
    (last, { stage }) => (grade1StageReady(stage, env) ? Math.max(last, stage) : last),
    0,
  );
}

export const anyGrade1StageReady = (env: Grade1ReadinessEnv = currentEnv()): boolean =>
  lastReadyGrade1Stage(env) > 0;
