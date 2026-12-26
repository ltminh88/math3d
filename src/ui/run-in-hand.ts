// The answers of a run still being played, kept on this device after every one. A run is written to
// the store when it ends or is left by its button. An iPad that closes the page in between (the
// Home button, a flat battery, a reload) used to take every answer with it, while the stage already
// counted as played today. What is kept is what leaving the run now would write, under the run's own
// id, so that writing it twice pays once; the next start of the game writes it
// (runs-left-behind.ts). It lies in localStorage, which takes a write at once: the store cannot
// finish one while its page is being closed.
//
// While a page plays a run it holds a Web Lock named after the run, and the browser lets go of it
// when the page is gone. So a second tab can tell a run that was cut short from one that goes on.
import { deviceStorage } from '../learning/run-start-seed';
import type { SessionResult } from '../learning/session-recorder';

export const RUNS_IN_HAND_STORAGE_KEY = 'math3d.runsInHand';
/** Runs kept, the oldest dropped first. They only pile up while the store refuses every write. */
export const RUNS_IN_HAND_KEPT = 10;

/**
 * A run answered to its end whose finish the page may not live to count:
 * the daily set's own day (its streak and finish coins are still owed), or
 * the quick check's stamp and the probes it could not fit. Written with the
 * answers, so the next start finishes what the page could not.
 */
export type RunFinish = { dailyDay: number } | { quickCheckAt: number; pending: readonly string[] };

/** A kept run: what leaving it would write, plus its finish when it had one. */
export type KeptRun = SessionResult & { finish?: RunFinish };

type Runs = Record<string, KeptRun>;

/** Read anew before every write, so two tabs never drop each other's runs. */
function readRuns(): Runs {
  try {
    const parsed: unknown = JSON.parse(deviceStorage()?.getItem(RUNS_IN_HAND_STORAGE_KEY) ?? '{}');
    return parsed && typeof parsed === 'object' ? { ...(parsed as Runs) } : {};
  } catch {
    return {}; // blocked storage or a damaged value: nothing to write later
  }
}

function writeRuns(runs: Runs): void {
  const kept = Object.fromEntries(Object.entries(runs).slice(-RUNS_IN_HAND_KEPT));
  try {
    deviceStorage()?.setItem(RUNS_IN_HAND_STORAGE_KEY, JSON.stringify(kept));
  } catch {
    // Blocked or full storage: the run lives in the page alone, as it did before.
  }
}

const lockOf = (batchId: string): string => `math3d.run.${batchId}`;
/** The runs this page plays, each with the function that lets go of its lock. */
const played = new Map<string, () => void>();

function hold(batchId: string): void {
  if (played.has(batchId)) return;
  const over = new Promise<void>((resolve) => played.set(batchId, resolve));
  // Safari before 15.4 has no locks: there a second tab would take the run for one cut short.
  void globalThis.navigator?.locks?.request(lockOf(batchId), () => over).catch(() => {});
}

/** Keeps what the run would write if it were left now; called again after every answer. */
export function keepRunInHand(run: SessionResult, finish?: RunFinish): void {
  const { batchId } = run.delta;
  hold(batchId);
  writeRuns({ ...readRuns(), [batchId]: finish ? { ...run, finish } : run });
}

/** The run is in the store, or its progress is gone: nothing is left to write. */
export function forgetRunInHand(batchId: string): void {
  const { [batchId]: known, ...others } = readRuns();
  if (known) writeRuns(others);
  played.get(batchId)?.();
  played.delete(batchId);
}

/** Every kept run, the oldest first, those still being played too. */
export const runsInHand = (): KeptRun[] =>
  Object.values(readRuns()).filter((run) => typeof run?.delta?.profileId === 'string');

/** A page closed a moment ago may still hold its runs: wait this long for it to let go. */
const LET_GO_MS = 1000;

/** Runs `job` for a run no page plays any more; a run that goes on elsewhere is left alone. */
export async function unlessPlayed(batchId: string, job: () => Promise<void>): Promise<void> {
  const locks = globalThis.navigator?.locks;
  if (!locks) return job();
  const patience = new AbortController();
  const timer = setTimeout(() => patience.abort(), LET_GO_MS);
  let free = false;
  try {
    await locks.request(lockOf(batchId), { signal: patience.signal }, async () => {
      free = true;
      clearTimeout(timer);
      await job();
    });
  } catch (err) {
    if (free) throw err; // the job's own failure; giving up the wait is none
  }
}
