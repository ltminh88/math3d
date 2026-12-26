// Test builds only (`vite build --mode test`): `window.__game.island` lets e2e
// specs start an English run (the island level shell of 1A is not on main yet)
// and read the current item's answer. Installed from the test-debug hook;
// the run commits through the same level path the host uses (levelId 'island').
import { lookWbUnitForStage } from '../../english/content/look-wb/look-wb-units';
import { type EnglishExpected, expectedOf } from '../../english/engine/answer-check';
import { ENGLISH_BOOKS, type EnglishBook } from '../../english/english-books';
import type { EnglishBookId, EnglishScriptSlot } from '../../english/english-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { planSession } from '../../learning/session-planner';
import { createSessionRecorder } from '../../learning/session-recorder';
import { firstCompletionBonus, levelRunToCommit } from '../../levels/shared/level-run-result';
import type { LevelLearning } from '../../levels/shared/level-types';
import { newId } from '../../store/new-id';
import { getWorld } from '../game-state';
import { commitLevelRun, connectedStore } from '../progress-sync';
import { getEnglishRunLive, startEnglishRun } from './english-run';

export interface IslandRunState {
  readonly round: number;
  readonly total: number;
  readonly done: boolean;
  readonly skillId: string | null;
  readonly kind: string | null;
  readonly hintRung: number;
}

export interface IslandTestHook {
  /** Mounts a run in a full-screen test container (removes any previous one). */
  start(stage: number, seed?: number): void;
  /** Mounts a LOOK workbook run on `stage` (default 1) that plays `slots` instead of its script. */
  startWorkbookScript(slots: readonly EnglishScriptSlot[], seed?: number, stage?: number): void;
  /** Mounts a run of `bookId` on `stage` that plays `slots` instead of its planner. */
  startScript(
    bookId: EnglishBookId,
    slots: readonly EnglishScriptSlot[],
    seed?: number,
    stage?: number,
  ): void;
  /** The live run, or null before the first start. */
  state(): IslandRunState | null;
  /** What the current item expects, in the terms a spec taps. */
  currentAnswer(): EnglishExpected | null;
  /** Abort the running run (3B): the run resolves `{completed: false}`. */
  abort(): void;
}

export function createIslandTestHook(): IslandTestHook {
  let controller: AbortController | null = null;
  // The pause state from before the first of a run of mounts: starting again
  // without aborting must restore that, not the paused state it inherited.
  let pausedBefore: boolean | null = null;
  let activeRun = 0;
  const run = (book: EnglishBook, stage: number, seed?: number): void => {
    const store = connectedStore();
    if (!store) throw new Error('island test hook: store not connected');
    document.getElementById('english-test-run')?.remove();
    const container = document.createElement('div');
    container.id = 'english-test-run';
    container.style.cssText = 'position:fixed;inset:0;z-index:10000';
    document.body.appendChild(container);
    // The run covers the village whole; pause the world behind it, as the
    // real level host suspends it, and restore the earlier pause state
    // when the run ends (finish or abort both resolve the promise).
    const world = getWorld();
    const runId = ++activeRun;
    pausedBefore ??= world.paused;
    world.paused = true;
    world.pausedForHook = true;
    controller = new AbortController();
    const sessionNo = store.nextSessionNo();
    const stats = () => store.getSnapshot().factStats;
    const rng = mulberry32(seed ?? sessionNo);
    const recorder = createSessionRecorder({
      profileId: store.getSnapshot().profile.id,
      levelId: book.levelId,
      sessionNo,
      stage,
      getStat: (key) => stats()[key],
      now: Date.now,
      newId,
    });
    const learning: LevelLearning = {
      stats,
      sessionNo,
      rng,
      planSession: (pool, length) =>
        planSession({ stats: stats(), pool, tables: [], sessionNo, rng, length }),
      record: (outcome) => recorder.recordQuestion(outcome),
    };
    void startEnglishRun({
      book,
      stage,
      ui: container,
      learning,
      signal: controller.signal,
    })
      .then((result) => {
        // The run draws no finish screen (the level shell owns it), so the
        // hook shows a minimal summary line itself for the spec to assert.
        const summary = document.createElement('p');
        summary.className = 'english-test-summary';
        summary.textContent = `Bạn đúng ${result.correctCount}/${result.roundsPlayed} câu.`;
        container.appendChild(summary);
        const commit = levelRunToCommit(recorder, result);
        if (commit) void commitLevelRun(commit, firstCompletionBonus(book.levelId, commit));
      })
      .finally(() => {
        if (runId !== activeRun) return;
        world.paused = pausedBefore ?? false;
        world.pausedForHook = false;
        pausedBefore = null;
      });
  };
  return {
    start(stage, seed) {
      run(ENGLISH_BOOKS.cec, stage, seed);
    },
    startWorkbookScript(slots, seed, stage = 1) {
      const base = ENGLISH_BOOKS['look-wb'];
      const unit = { ...lookWbUnitForStage(stage), script: slots, rounds: slots.length };
      run({ ...base, roundsFor: () => slots.length, unitForStage: () => unit }, stage, seed);
    },
    startScript(bookId, slots, seed, stage = 1) {
      const base = ENGLISH_BOOKS[bookId];
      const unit = { ...base.unitForStage(stage), script: slots, rounds: slots.length };
      run({ ...base, roundsFor: () => slots.length, unitForStage: () => unit }, stage, seed);
    },
    abort() {
      controller?.abort();
    },
    state() {
      const live = getEnglishRunLive();
      if (live.round === 0) return null;
      return {
        round: live.round,
        total: live.total,
        done: live.done,
        skillId: live.skillId,
        kind: live.item?.kind ?? null,
        hintRung: live.hintRung,
      };
    },
    currentAnswer() {
      const live = getEnglishRunLive();
      return live.item ? expectedOf(live.item) : null;
    },
  };
}
