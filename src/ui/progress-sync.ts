// Writes the UI's optimistic progress view through to the game store (IndexedDB). Quiz answers
// are committed in batches (every 5 questions, after each correct bridge answer, when the quiz
// closes, or when the page hides) and, like level runs, retried until they land
// (pending-session-commits.ts); every other change is written at once. Writes run in order
// through one queue.
// The state and the queue live in progress-sync-core.ts; this file is what the UI calls.
import type { FactKey } from '../learning/fact-key';
import type { SessionDelta } from '../learning/learning-types';
import type { QuestionOutcome, SessionResult } from '../learning/session-recorder';
import { createQuizPlanner } from '../quiz/learning-quiz-adapter';
import { createMiloBridgeRun } from '../quiz/milo-bridge-run';
import type { Question, QuizMode } from '../quiz/question-types';
import { questCompleteDelta } from '../quiz/quiz-answer-batch';
import { BRIDGE_LEVEL_ID } from '../store/legacy-save-import';
import { newId } from '../store/new-id';
import type { ProgressRecords, ReplaceOptions } from '../store/profile-replacement';
import type { GameMeta } from '../store/save-schema';
import { progressViewFromSnapshot } from '../store/store-to-save-v1';
import { gameState } from './game-state';
import type { CommitBonus, PendingCommit } from './pending-session-commits';
import {
  batch,
  dropPendingAnswers,
  enqueue,
  flushProgress,
  noteHeldLearner,
  openQuizBatch,
  stageQuizBatch,
  store,
  unsent,
} from './progress-sync-core';
import { keepRunInHand } from './run-in-hand';
import { writeRunsLeftBehind } from './runs-left-behind';

export { type ConnectOptions, connectedStore, connectStore } from './progress-sync-core';
export { flushProgress };

export const QUIZ_BATCH_SIZE = 5;

// Math.random is seeded in parity runs, so quiz content stays deterministic there.
const planner = createQuizPlanner(Math.random);
/** Milo's current bridge run (`${profile}:milo`); see milo-bridge-run.ts. */
const miloRun = createMiloBridgeRun();

export function nextQuizQuestion(mode: QuizMode, lastKey: string): Question {
  const profileId = store?.getSnapshot().profile.id;
  if (mode === 'bridge' && profileId !== undefined)
    miloRun.beginIfNeeded(profileId, lastKey === '');
  const question = planner.next(
    {
      mode,
      table: gameState.progress.table,
      stats: store?.getSnapshot().factStats ?? {},
      sessionNo: store?.nextSessionNo() ?? 1,
      avoid: mode === 'bridge' ? miloRun.avoid : undefined,
      shown: mode === 'bridge' ? miloRun.shown : undefined,
    },
    lastKey,
  );
  if (mode === 'bridge') miloRun.record(question);
  return question;
}

/** One finished question (solved or abandoned) with its frozen reward. */
export function recordQuizQuestion(
  outcome: QuestionOutcome,
  reward: { xp: number; coins: number },
): void {
  const s = store;
  if (!s) return;
  const open = openQuizBatch(s);
  open.recordQuestion(outcome, reward);
  if (gameState.quizMode === 'bridge')
    open.setLevelProgress(BRIDGE_LEVEL_ID, gameState.progress.bridge);
  keepRunInHand(open.soFar());
  // A built bridge segment is the progress a child notices missing: commit it right away.
  const bridgeStep = gameState.quizMode === 'bridge' && outcome.correct;
  if (bridgeStep || open.size >= QUIZ_BATCH_SIZE) void flushProgress();
}

export const saveAvatar = (avatar: string): Promise<boolean> => enqueue((s) => s.setAvatar(avatar));
export const saveGameMeta = (patch: Partial<GameMeta>): Promise<boolean> =>
  enqueue((s) => s.updateGameMeta(patch));
export const saveQuestAccepted = (): Promise<boolean> =>
  enqueue((s) => s.acceptLevel(BRIDGE_LEVEL_ID));

export function saveQuestComplete(): Promise<boolean> {
  void flushProgress();
  return enqueue((s) =>
    s.commitSession(questCompleteDelta(s.getSnapshot().profile.id, newId(), Date.now())),
  );
}

/**
 * Commits a finished level run after any pending quiz answers (same queue, retried like a quiz
 * batch), adding `bonus` decided at commit time; once it lands its XP and coins go to the
 * progress view. Resolves to the committed delta, or undefined when this attempt did not land
 * (kept for the next flush unless the store refused it for good).
 */
export async function commitLevelRun(
  run: SessionResult,
  bonus?: CommitBonus,
): Promise<SessionDelta | undefined> {
  stageQuizBatch();
  let committed: SessionDelta | undefined;
  unsent.push({
    session: run,
    bonus,
    onCommitted: (delta) => {
      committed = delta;
      gameState.progress.xp += delta.xp;
      gameState.progress.coins += delta.coins;
      gameState.progress.eCoins += delta.eCoins ?? 0;
    },
  });
  await flushProgress();
  return committed;
}

/**
 * Commits a finished daily-practice answer batch (facts + per-answer coins) after any pending
 * quiz answers, retried like a quiz batch. No level result, no bonus: the daily finish
 * reward is the store's commitDailyRun (`finish`), not this delta. Coins are already in the
 * progress view (optimistic, at answer time), so nothing is added here.
 */
export async function commitDailyAnswers(
  result: SessionResult,
  finish?: PendingCommit['finish'],
): Promise<boolean> {
  unsent.push({ session: result, finish });
  return flushProgress();
}

/**
 * Replaces all progress (reset, save-code import) and re-hydrates the view; pending answers
 * belonged to the old progress and are dropped. False when the store refused (view unchanged).
 */
export async function replaceAllProgress(
  records: ProgressRecords,
  options?: ReplaceOptions,
): Promise<boolean> {
  dropPendingAnswers();
  const ok = await enqueue((s) => s.replaceProgress(records, options));
  if (ok && store) gameState.progress = progressViewFromSnapshot(store.getSnapshot());
  return ok;
}

/**
 * Switches to the other child. Pending answers are committed to the current child first; when
 * they could not be saved the switch is refused (view unchanged), so they are never dropped.
 */
export async function switchPlayer(profileId: string): Promise<boolean> {
  if (!(await flushProgress())) return false;
  const ok = await enqueue(async (s) => {
    await s.switchProfile(profileId);
    await writeRunsLeftBehind(s);
  });
  if (ok && store) {
    gameState.progress = progressViewFromSnapshot(store.getSnapshot());
    noteHeldLearner(store);
  }
  return ok;
}

/** Committed + pending attempts/correct per fact (book check marks, settings summary);
    the first-try mask rides along from the committed record for the settings percent. */
export function factCountsView(): Record<
  FactKey,
  { attempts: number; correct: number; recent?: number; recentCount?: number }
> {
  const counts: Record<
    FactKey,
    { attempts: number; correct: number; recent?: number; recentCount?: number }
  > = {};
  const add = (key: FactKey, attempts: number, correct: number): void => {
    const c = counts[key] ?? { attempts: 0, correct: 0 };
    counts[key] = { ...c, attempts: c.attempts + attempts, correct: c.correct + correct };
  };
  for (const [key, f] of Object.entries(store?.getSnapshot().factStats ?? {})) {
    add(key, f.attempts, f.correct);
    const c = counts[key];
    if (c) {
      c.recent = f.recent;
      c.recentCount = f.recentCount;
    }
  }
  for (const delta of unsent.deltas())
    for (const [key, f] of Object.entries(delta.facts)) add(key, f.a, f.c);
  for (const [key, f] of Object.entries(batch?.pendingCounts() ?? {}))
    add(key, f.attempts, f.correct);
  return counts;
}
