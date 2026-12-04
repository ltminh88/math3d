// Which workbook stages may reach a child: only units marked `ready` (finished content). Until
// one is, the workbook gate is not built and every stage reads "Sắp ra mắt". Test builds
// (vitest, e2e, parity run `--mode test`) may force every stage ready through
// `globalThis.__LOOK_WB_READY__ = true`. A production build inlines MODE as 'production', so a
// page script setting that global can never open the workbook.
import { LOOK_WB_UNITS } from '../../english/content/look-wb/look-wb-units';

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
  const unit = LOOK_WB_UNITS.find((u) => u.stage === stage);
  return unit !== undefined && (forced(env) || unit.ready === true);
}

export function lookWbAnyStageReady(env: ReadinessEnv = currentEnv()): boolean {
  return forced(env) || LOOK_WB_UNITS.some((u) => u.ready === true);
}
