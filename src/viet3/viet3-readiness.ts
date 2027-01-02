// Which grade-3 Vietnamese stages may reach a child: none until its block has been read
// through. Test builds may force the written stages through `globalThis.__VIET3_READY__ = true`,
// like grade-1 Vietnamese.

/** Stages written so far. */
export const VIET3_WRITTEN_STAGES: readonly number[] = [1, 2, 3, 4, 8];

/** Stages a child may play. */
export const VIET3_READY_STAGES: readonly number[] = [1, 2, 3, 4];

declare global {
  var __VIET3_READY__: unknown;
}

export interface Viet3ReadinessEnv {
  readonly mode: string;
  readonly override: unknown;
}

const currentEnv = (): Viet3ReadinessEnv => ({
  mode: import.meta.env.MODE,
  override: globalThis.__VIET3_READY__,
});

export function viet3StageReady(stage: number, env: Viet3ReadinessEnv = currentEnv()): boolean {
  const written = VIET3_WRITTEN_STAGES.includes(stage);
  const forced = env.mode === 'test' && typeof env.override === 'boolean';
  return written && (forced ? env.override === true : VIET3_READY_STAGES.includes(stage));
}

export const anyViet3StageReady = (env: Viet3ReadinessEnv = currentEnv()): boolean =>
  VIET3_WRITTEN_STAGES.some((stage) => viet3StageReady(stage, env));
