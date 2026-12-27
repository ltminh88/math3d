// The quick-check run (boost, Phase 5B): the 12-probe adaptive check from the
// daily screen. Plan-driven (quick-check-plan.ts): each item is a forced bug
// draw, recorded through the same answer batch as daily practice — but with
// no coins, no XP and no score. Leaving mid-check keeps the answered items;
// the probes never shown are saved as the child's pending probes and come first next
// time. The finish screen lists up to 3 weak focus skills, never a score.
import { dayNumber } from '../learning/daily-intervals';
import { dailySeed } from '../learning/daily-planner';
import { skillKey } from '../learning/fact-key';
import {
  createQuickCheckWalk,
  QUICK_CHECK_MAX_ITEMS,
  type QuickCheckItem,
  type QuickCheckWalk,
  quickCheckOrder,
} from '../learning/quick-check-plan';
import { mulberry32, type Rng } from '../learning/seeded-rng';
import type { QuestionOutcome } from '../learning/session-recorder';
import type { ReasoningRoundPlan } from '../levels/shared/reasoning-round-slot';
import { itemForSkill } from '../practice/item-for-skill';
import { createQuizAnswerBatch, type QuizAnswerBatch } from '../quiz/quiz-answer-batch';
import { appSettings } from '../store/app-settings';
import type { GameStore } from '../store/game-store-api';
import { newId } from '../store/new-id';
import { quickCheckPatch, quickCheckStateOf } from '../store/quick-check-per-profile';
import type { Profile } from '../store/save-schema';
import { mountSkillItem, skillItemHtml } from './daily-skill-item';
import { closeDialog, openDialog } from './dialog';
import { onDialogClosed } from './on-dialog-closed';
import { commitDailyAnswers, connectedStore } from './progress-sync';
import { showQuickCheckFinish } from './quick-check-finish';
import { judgedLastProbe } from './quick-check-kept-finish';
import { tq } from './quick-check-strings';
import { installQuickCheckTestHook, removeQuickCheckTestHook } from './quick-check-test-hook';
import { keepRunInHand } from './run-in-hand';

export interface QuickCheckRunState {
  readonly store: GameStore;
  /** Who takes the check: a save code entered in another window brings another child meanwhile. */
  readonly profile: Profile;
  readonly walk: QuickCheckWalk;
  readonly batch: QuizAnswerBatch;
  readonly rng: Rng;
  plan: ReasoningRoundPlan | null;
  currentItem: QuickCheckItem | null;
  correctCount: number;
  committed: boolean;
  /** Whether the last item was answered right on the first try (the diagnostic pick). */
  lastFirstTry: boolean | null;
  current: { destroy(): void } | null;
  readonly signal: AbortController;
}

let run: QuickCheckRunState | null = null;

/** The current run, or null. */
export function currentQuickCheckRun(): QuickCheckRunState | null {
  return run;
}

/** Opens the check from the daily screen (the button shows only when due). */
export function openQuickCheck(): void {
  const store = connectedStore();
  if (!store) return;
  const snapshot = store.getSnapshot();
  const order = quickCheckOrder(
    quickCheckStateOf(appSettings.get(), snapshot.profile).pending ?? [],
  );
  const today = dayNumber(Date.now());
  run = {
    store,
    profile: snapshot.profile,
    walk: createQuickCheckWalk(order),
    batch: createQuizAnswerBatch({
      profileId: snapshot.profile.id,
      sessionNo: store.nextSessionNo(),
      getStat: (key) => store.getSnapshot().factStats[key],
      now: Date.now,
      newId,
    }),
    rng: mulberry32(dailySeed(today, snapshot.profile.id) ^ 0x51ed),
    plan: null,
    currentItem: null,
    correctCount: 0,
    committed: false,
    lastFirstTry: null,
    current: null,
    signal: new AbortController(),
  };
  onDialogClosed(run.signal.signal, closeRun);
  if (import.meta.env.MODE === 'test') installQuickCheckTestHook(() => run);
  renderItem();
}

// The dialog was closed with its X: what the child opens next is left alone.
const closeRun = (): void => {
  void saveAnswered();
  destroyQuickCheckRun();
};

const onAnswered = (outcome: QuestionOutcome): void => {
  if (!run) return;
  // No coins, no XP: the check only seeds stats. The walk keys on the FIRST
  // pick (firstTry): a bug pick followed by the right answer still shows the
  // bug, so it counts as wrong for the walk even though the item is solved.
  run.batch.recordQuestion(outcome, { xp: 0, coins: 0 });
  run.lastFirstTry = outcome.firstTry;
  if (outcome.correct) run.correctCount += 1;
  const { pending, finish } = judgedLastProbe(run.walk, outcome.firstTry, run.batch.size);
  keepRunInHand(run.batch.soFar(), finish);
  // Not done yet (no stamp for this child, so the button stays): only the probes not shown yet are
  // saved, so the next check goes on from here, however this one ends.
  appSettings.update(quickCheckPatch(appSettings.get(), run.profile, { pending }));
};

const onNext = (): void => {
  if (!run) return;
  renderItem();
};

function renderItem(): void {
  if (!run) return;
  const item = run.walk.next(run.lastFirstTry);
  if (!item) {
    void finishRun();
    return;
  }
  const plan: ReasoningRoundPlan = {
    skillId: item.probe.skill,
    tier: item.tier,
    factKey: skillKey(item.probe.skill),
    item: itemForSkill(item.probe.skill, run.rng, item.tier, {
      forcedBugs: [item.probe.bug],
      ladder: item.probe.family === 'add' ? item.ladder : undefined,
    }),
  };
  run.plan = plan;
  run.currentItem = item;
  const shown = run.walk.shown;
  const isLast = shown >= QUICK_CHECK_MAX_ITEMS;
  run.current?.destroy();
  if (
    !openDialog(
      `${tq('title')} · ${tq('itemOf', { n: shown, total: QUICK_CHECK_MAX_ITEMS })}`,
      skillItemHtml(shown - 1, QUICK_CHECK_MAX_ITEMS, null),
      'daily',
    )
  )
    return;
  const skill = mountSkillItem(plan, isLast, run.signal.signal, {
    onAnswered,
    onNext,
    onLeave: () => void leaveRun(),
  });
  run.current = { destroy: () => skill.destroy() };
}

async function finishRun(closed = false): Promise<void> {
  if (!run || run.committed) return;
  run.committed = true;
  const { batch, walk, store, profile } = run;
  const unchecked = walk.unchecked();
  // The check is done: stamp the time and save the probes it could not fit, so the next check
  // (14+ days later) puts them first. Before the answers: the run's kept record goes with them.
  const settings = appSettings.get();
  appSettings.update(
    quickCheckPatch(settings, profile, {
      at: Date.now(),
      pending: unchecked.map((p) => p.id),
    }),
  );
  await commitDailyAnswers(batch.finish());
  if (!closed) showQuickCheckFinish(store);
}

async function saveAnswered(): Promise<void> {
  if (!run || run.committed) return;
  // The last probe already has its result: closing counts as done, screen aside.
  if (run.walk.shown >= QUICK_CHECK_MAX_ITEMS && run.batch.size >= run.walk.shown)
    return finishRun(true);
  run.committed = true;
  if (run.batch.size > 0) await commitDailyAnswers(run.batch.finish());
}

async function leaveRun(): Promise<void> {
  const left = run;
  if (!left || left.committed) return;
  await saveAnswered();
  if (run !== left) return; // its X was pressed while the answers were being saved
  destroyQuickCheckRun();
  closeDialog();
}

/** Destroys the current run (if any) without committing — the finish screen's back button. */
export function destroyQuickCheckRun(): void {
  if (!run) return;
  run.current?.destroy();
  run.signal.abort();
  if (import.meta.env.MODE === 'test') removeQuickCheckTestHook();
  run = null;
}
