// Which workbook stages may reach a child: only stages listed ready (finished content). Until
// one is, the workbook gate is not built and every stage reads "Sắp ra mắt". Test builds
// (vitest, e2e, parity run `--mode test`) may force every stage ready through
// `globalThis.__LOOK_WB_READY__ = true`. A production build inlines MODE as 'production', so a
// page script setting that global can never open the workbook.
import {
  LOOK_WB_READY_STAGES,
  LOOK_WB_STAGE_TABLE,
} from '../../english/content/look-wb/look-wb-stage-table';

declare global {
  var __LOOK_WB_READY__: unknown;
}

export interface ReadinessEnv {
  readonly mode: string;
  readonly override: unknown;
}

const currentEnv = (): ReadinessEnv => ({
  mode: import.meta.env.MODE,
  override: globalThis.__LOOK_WB_READY__,
});

const forced = (env: ReadinessEnv): boolean => env.mode === 'test' && env.override === true;

export function lookWbStageReady(stage: number, env: ReadinessEnv = currentEnv()): boolean {
  const known = LOOK_WB_STAGE_TABLE.some((row) => row.stage === stage);
  return known && (forced(env) || LOOK_WB_READY_STAGES.includes(stage));
}

export function lookWbAnyStageReady(env: ReadinessEnv = currentEnv()): boolean {
  return forced(env) || LOOK_WB_READY_STAGES.length > 0;
}
