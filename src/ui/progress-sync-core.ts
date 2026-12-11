// The shared state and write queue behind progress-sync.ts: the connected store, the open
// quiz batch and the unsent commits, plus the one ordered queue every write runs through.
// Split out so the write path and the callers that feed it each stay readable; the public
// surface is still progress-sync.ts.
import { createQuizAnswerBatch, type QuizAnswerBatch } from '../quiz/quiz-answer-batch';
import { ProfileSwitchedError } from '../store/active-profile-guard';
import type { GameStore } from '../store/game-store-api';
import { newId } from '../store/new-id';
import { type LearnerKind, learnerOf } from '../store/save-schema';
import { progressViewFromSnapshot } from '../store/store-to-save-v1';
import { gameState } from './game-state';
import { PendingSessionCommits } from './pending-session-commits';
import { showToast } from './toast-and-persist';

export let store: GameStore | undefined;
export let batch: QuizAnswerBatch | undefined;
/** Finished sessions whose commit has not succeeded yet. */
export const unsent = new PendingSessionCommits();
let queue: Promise<void> = Promise.resolve();
let onProfileSwitched: (before: LearnerKind) => void = () => {};
/** The child this tab holds (the store's snapshot), to tell who it held before a follow. */
let heldLearner: LearnerKind = 'grade3';

function reportFailure(err: unknown): void {
  console.error('Saving progress failed', err);
  if (!gameState.saveFailWarned) {
    gameState.saveFailWarned = true;
    showToast('Trình duyệt chưa cho phép lưu. Tiến trình chỉ được giữ trong lần chơi này.');
  }
}

/** Pending answers belonged to progress that is gone: the open batch and the unsent commits. */
export function dropPendingAnswers(): void {
  batch = undefined;
  unsent.clear();
}

/** Remembers which child the store's snapshot now holds. */
export function noteHeldLearner(s: GameStore): void {
  heldLearner = learnerOf(s.getSnapshot().profile);
}

/**
 * Another tab replaced the active profile; the store already follows the new one. Pending answers
 * belonged to the old profile: drop them and re-hydrate the view from the new snapshot.
 */
function followProfileSwitch(s: GameStore): void {
  dropPendingAnswers();
  gameState.progress = progressViewFromSnapshot(s.getSnapshot());
  const before = heldLearner;
  noteHeldLearner(s);
  onProfileSwitched(before);
}

/**
 * Runs store writes one after another; resolves false (after reporting) when the write failed or
 * no store is connected. A failure never blocks later writes.
 */
export function enqueue(job: (s: GameStore) => Promise<unknown>): Promise<boolean> {
  const s = store;
  if (!s) {
    reportFailure(new Error('Game store is not connected'));
    return Promise.resolve(false);
  }
  const run = queue
    .then(() => job(s))
    .then(
      () => true,
      (err: unknown) => {
        if (err instanceof ProfileSwitchedError) followProfileSwitch(s);
        else reportFailure(err);
        return false;
      },
    );
  queue = run.then(() => undefined);
  return run;
}

export interface ConnectOptions {
  /** Another tab switched the active profile (view already re-hydrated). */
  onProfileSwitched?: (before: LearnerKind) => void;
}

export function connectStore(connected: GameStore, options: ConnectOptions = {}): void {
  store = connected;
  onProfileSwitched = options.onProfileSwitched ?? (() => {});
  dropPendingAnswers();
  noteHeldLearner(connected);
  gameState.progress = progressViewFromSnapshot(connected.getSnapshot());
}

export const connectedStore = (): GameStore | undefined => store;

/** The open quiz batch, opened against the connected profile on first use. */
export function openQuizBatch(s: GameStore): QuizAnswerBatch {
  batch ??= createQuizAnswerBatch({
    profileId: s.getSnapshot().profile.id,
    sessionNo: s.nextSessionNo(),
    getStat: (key) => s.getSnapshot().factStats[key],
    now: Date.now,
    newId,
  });
  return batch;
}

/** Moves the open quiz batch (if it has answers) to the unsent commits. */
export function stageQuizBatch(): void {
  if (batch && batch.size > 0) unsent.push({ session: batch.finish() });
  batch = undefined;
}

/** Commits pending quiz answers, pending level runs and the combo. */
export function flushProgress(): Promise<boolean> {
  stageQuizBatch();
  return enqueue(async (s) => {
    const refused = await unsent.commitAll(s);
    const { combo } = gameState.progress;
    if (s.getSnapshot().gameMeta.combo !== combo) await s.updateGameMeta({ combo });
    if (refused) throw refused; // reported once the queue moved on
  });
}
