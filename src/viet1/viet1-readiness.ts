// Which Vietnamese stages may reach a child: none yet. Stages 1–4 are written and closed until
// the small PR after this one brings the save code, the daily cap and the parent progress; only
// then does the first block open and the third subject button stand on the page. Test builds may
// open the written stages through `globalThis.__VIET1_READY__ = true`, like grade-1 maths.

/** Stages written so far. */
export const VIET1_WRITTEN_STAGES: readonly number[] = [1, 2, 3, 4];

/** Stages a child may play. Empty in this PR: the subject is closed. */
export const VIET1_READY_STAGES: readonly number[] = [];

declare global {
  var __VIET1_READY__: unknown;
}

export interface VietReadinessEnv {
  readonly mode: string;
  readonly override: unknown;
}

const currentEnv = (): VietReadinessEnv => ({
  mode: import.meta.env.MODE,
  override: globalThis.__VIET1_READY__,
});

export function vietStageReady(stage: number, env: VietReadinessEnv = currentEnv()): boolean {
  const written = VIET1_WRITTEN_STAGES.includes(stage);
  const forced = env.mode === 'test' && typeof env.override === 'boolean';
  return written && (forced ? env.override === true : VIET1_READY_STAGES.includes(stage));
}

export const anyVietStageReady = (env: VietReadinessEnv = currentEnv()): boolean =>
  VIET1_WRITTEN_STAGES.some((stage) => vietStageReady(stage, env));
