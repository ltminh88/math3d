// The practice run's shared types (split out of practice-run.ts): the live run
// state its item steps read and write, the start options daily and lesson pass
// in, the test hook and what a finished run earned.
import type { FactKey } from '../learning/fact-key';
import type { LastRun } from '../learning/last-run-items';
import type { ReplayPayTier } from '../learning/replay-pay';
import type { Rng } from '../learning/seeded-rng';
import type { QuestionOutcome } from '../learning/session-recorder';
import type { SkillTier } from '../learning/skill-tiers';
import type { ReasoningRoundPlan } from '../levels/shared/reasoning-round-slot';
import type { QuizAnswerBatch } from '../quiz/quiz-answer-batch';
import type { GameStore } from '../store/game-store-api';
import { td } from './daily-practice-strings';
import type { DialogKind } from './game-state';
import type { ReplayPayGate } from './replay-pay-gate';
import type { RunFinish } from './run-in-hand';

export interface PracticeRunState {
  readonly keys: readonly FactKey[];
  index: number;
  plan: ReasoningRoundPlan | null;
  readonly store: GameStore;
  readonly batch: QuizAnswerBatch;
  /** Coins actually earned this run (tiered, R285/R286) — the finish screen
   * shows these, never a correct-count × 5. */
  earnedCoins: number;
  earnedECoins: number;
  /** Correct answers on the first try ("Đúng ngay lần đầu: X/Y"). */
  firstTryCount: number;
  committed: boolean;
  readonly rng: Rng;
  /** Fingerprints shown this run (anti-repeat Phase 3): the fresh draw avoids
   * them, and the recorder stores them into each skill's `seen` (Phase 2). */
  readonly shown: number[];
  readonly signal: AbortController;
  current: { destroy(): void; missed(): QuestionOutcome | null } | null;
  readonly kind: DialogKind;
  readonly titleFor: (index: number, total: number) => string;
  readonly alreadyCounted: boolean;
  /** The daily set's own day (daily only): kept with the answers once the last
   * one is in, so a page closed before the finish still counts that day. */
  readonly dailyDay?: number;
  /** The question on screen already has its result. */
  answeredCurrent: boolean;
  /** The no-coins line shown above each item on a third same-day run, else null. */
  readonly startNote: string | null;
  readonly countFinish?: (store: GameStore) => Promise<unknown>;
  readonly onFinish: (earned: PracticeRunEarnings) => void;
  readonly testHook?: PracticeTestHook;
  /** Same-day replay half pay for this run's key (lesson N or the daily set). */
  readonly replay: ReplayPayGate;
  /** The scope's previous run, drawn around, and this run's record of what it shows. */
  readonly lastRun: LastRun;
  /** Exam mode (the term practice test), absent on an ordinary run. */
  readonly exam?: PracticeExamOptions;
}

/** Exam mode: each question at its slot's fixed tier under its area badge,
 * no hints and no coins (the item stamps its outcome praise-only), and every
 * outcome handed back with its slot index for the result screen. */
export interface PracticeExamOptions {
  readonly tiers: readonly SkillTier[];
  readonly badges?: readonly string[];
  /** Whether a drawn question fits its slot; a question that does not is
   * drawn again (at most twenty times) and recorded nowhere. */
  fits?(item: ReasoningRoundPlan['item'] & { readonly rare?: boolean }, index: number): boolean;
  onOutcome(outcome: QuestionOutcome, index: number): void;
}

/** Test builds only: installs the run's `window.__*` hook, removed with the run. */
export interface PracticeTestHook {
  install(getRun: () => PracticeRunState | null): void;
  remove(): void;
}

/** What a finished run actually earned (R285/R286): the finish screens show
 * these tiered totals, never correctCount × 5. */
export interface PracticeRunEarnings {
  /** Coins actually earned, split by wallet (T / E). */
  coins: number;
  eCoins: number;
  /** Questions answered correctly on the first try. */
  firstTry: number;
  /** Questions in the run. */
  total: number;
  /** A same-day replay: the coins above are half pay (the finish screen says so). */
  replayHalf: boolean;
  /** This run's replay pay tier (the finish screen notes half and no-coins runs). */
  replayTier: ReplayPayTier;
  /** Every question had its result and the child closed the box instead of asking for the
   * results: the run counts as finished, but no finish screen is shown. */
  closed: boolean;
}

export interface StartPracticeRunOptions {
  store: GameStore;
  keys: readonly FactKey[];
  seed: number;
  kind: DialogKind;
  /** Dialog title for item `index` of `total` (0-based). */
  titleFor(index: number, total: number): string;
  /** Replay half-pay key (learning/replay-pay.ts): the lesson's, or the daily
   * set's. Absent: no replay law at all (an exam run, played any times). */
  playKey?: string;
  /** Exam mode (see PracticeExamOptions); absent: the run is as before. */
  exam?: PracticeExamOptions;
  /** True when the run replays already-counted work (daily only): shows the note. */
  alreadyCounted?: boolean;
  /** The daily set's own day number (daily only). */
  dailyDay?: number;
  /** Counts a finished run in the store, right after its answers and before its kept record goes. */
  countFinish?(store: GameStore): Promise<unknown>;
  /** Called after the batch is committed on a finished run; shows the finish screen. */
  onFinish(earned: PracticeRunEarnings): void;
  testHook?: PracticeTestHook;
  /** The scope's last run (`lastRunItems.begin`); absent: nothing avoided or kept. */
  lastRun?: LastRun;
}

/** The note line above a practice item: the no-coins line on a third same-day
 * run, else the already-counted line on a daily replay, else none. */
export function runItemNote(
  run: Pick<PracticeRunState, 'startNote' | 'alreadyCounted'>,
): string | null {
  return run.startNote ?? (run.alreadyCounted ? td('alreadyDone') : null);
}

/** The finish to keep with the answers: the daily set's day once its last
 * question has its result, so a page closed before the finish counts it. */
export function dailyFinishOf(
  run: Pick<PracticeRunState, 'dailyDay' | 'index' | 'keys'>,
): RunFinish | undefined {
  return run.dailyDay !== undefined && run.index >= run.keys.length - 1
    ? { dailyDay: run.dailyDay }
    : undefined;
}

/** The last question having its result is the finish, not the count
 * recorded: a question that could not load was skipped and recorded none. */
export const lastQuestionAnswered = (
  run: Pick<PracticeRunState, 'index' | 'keys' | 'answeredCurrent'>,
): boolean => run.index >= run.keys.length - 1 && run.answeredCurrent;
