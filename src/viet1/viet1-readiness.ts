// Which Vietnamese stages may reach a child: none yet. Stages 1–14 are written and closed
// until the save code, the daily cap and the parent progress stand; only then does the
// first block open and the third subject button stand on the page. Test builds may open
// the written stages through `globalThis.__VIET1_READY__ = true`, like grade-1 maths.

/** Stages written so far. */
export const VIET1_WRITTEN_STAGES: readonly number[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14,
];

/** Stages a child may play. Empty for now: the subject is closed. */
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
