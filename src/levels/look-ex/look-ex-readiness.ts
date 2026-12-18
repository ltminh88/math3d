// Which extra-book stages may reach a child: only stages listed ready (finished content).
// Until one is, the extra-book gate is not built and every stage reads "Sắp ra mắt". Test
// builds (vitest, e2e, parity run `--mode test`) may force every stage ready through
// `globalThis.__LOOK_EX_READY__ = true`. A production build inlines MODE as 'production', so a
// page script setting that global can never open the book.
import {
  LOOK_EX_READY_STAGES,
  LOOK_EX_STAGE_TABLE,
} from '../../english/content/look-ex/look-ex-stage-table';

declare global {
  var __LOOK_EX_READY__: unknown;
}

export interface ReadinessEnv {
  readonly mode: string;
  readonly override: unknown;
}

const currentEnv = (): ReadinessEnv => ({
  mode: import.meta.env.MODE,
  override: globalThis.__LOOK_EX_READY__,
});

const forced = (env: ReadinessEnv): boolean => env.mode === 'test' && env.override === true;

export function lookExStageReady(stage: number, env: ReadinessEnv = currentEnv()): boolean {
  const known = LOOK_EX_STAGE_TABLE.some((row) => row.stage === stage);
  return known && (forced(env) || LOOK_EX_READY_STAGES.includes(stage));
}

export function lookExAnyStageReady(env: ReadinessEnv = currentEnv()): boolean {
  return forced(env) || LOOK_EX_READY_STAGES.length > 0;
}
