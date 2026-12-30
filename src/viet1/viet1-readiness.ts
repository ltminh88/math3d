// Which Vietnamese stages may reach a child. The first three blocks, sounds and tones,
// rhymes and hard rhymes, are open; with them the third subject button stands on the page.
// Later stages are written but closed until their block is finished. Test builds may
// open the written stages through `globalThis.__VIET1_READY__ = true`, like grade-1 maths.

/** Stages written so far. */
export const VIET1_WRITTEN_STAGES: readonly number[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24,
];

/** Stages a child may play. */
export const VIET1_READY_STAGES: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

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
