// Daily practice (phase 11): "Luyện tập hôm nay" in the shared world dialog (same layer
// as the bridge quiz). Up to 15 items due from the Leitner boxes; × / : items use the quiz
// dialog, `sk:` skills the step kit. +5 coins per correct answer (R285/R286: tiered —
// 2 on a second try, none from the third), +10 for a counted finish.
// The run loop itself lives in practice-run.ts (phase 06 extraction, no behaviour change);
// this module only plans the daily set and shows the streak finish screen.
import { anyGrade1StageReady, grade1StageReady } from '../grade1/grade1-readiness';
import { type ContentAccess, contentAccessFor } from '../learning/content-access';
import { dayNumber } from '../learning/daily-intervals';
import { isGrade1MathsKey, isVietKey } from '../learning/daily-key-access';
import {
  DAILY_UNLOCK_LEVEL,
  dailySeed,
  dailyUnlocked,
  planDailySet,
} from '../learning/daily-planner';
import { DAILY_FINISH_COINS, dailyCountedToday } from '../learning/daily-streak';
import type { FactKey } from '../learning/fact-key';
import { GRADE1_MATHS_LEVEL, grade1MathsAllowed } from '../learning/grade1-maths-access';
import { lastRunItems } from '../learning/last-run-items';
import type { FactStat } from '../learning/learning-types';
import { DAILY_PLAY_KEY } from '../learning/replay-pay';
import { runStartSeeds } from '../learning/run-start-seed';
import { VIET1_LEVEL, viet1Allowed } from '../learning/viet1-access';
import { isLevelRunning } from '../levels/shared/level-gates';
import type { DailyRunCommit, GameStore } from '../store/game-store-api';
import { anyVietStageReady } from '../viet1/viet1-readiness';
import { viet3Allowed } from '../viet3/viet3-access';
import { anyViet3StageReady } from '../viet3/viet3-readiness';
import { activeLearner } from './active-learner';
import { finishScreenHtml } from './daily-finish-screen';
import { td } from './daily-practice-strings';
import { installDailyTestHook } from './daily-test-hook';
import { closeDialog, openDialog } from './dialog';
import { gameState, getWorld } from './game-state';
import { refreshHud } from './hud';
import { byId } from './icons';
import { unlockQuestionVoice } from './kit/question-voice';
import { englishHomeOpen } from './learner-landing';
import {
  destroyPracticeRun,
  isKeyRenderable,
  type PracticeRunEarnings,
  type PracticeRunState,
  startPracticeRun,
} from './practice-run';
import { connectedStore } from './progress-sync';
import { showToast } from './toast-and-persist';

/** The daily run is a practice run; the alias keeps the test hook's type stable. */
export type DailyRunState = PracticeRunState;

/**
 * Learned pool without skills whose item the dialog cannot draw. Item-based (phase 04,
 * le 21/11 11:01 — never by family): the generated item is the ground truth. The planner
 * itself stays unaware of the UI: the call site filters the pool, so a smaller pool
 * just plans fewer items.
 */
function renderableStats(
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
): Readonly<Record<FactKey, FactStat | undefined>> {
  const out: Record<FactKey, FactStat | undefined> = {};
  for (const [key, stat] of Object.entries(stats)) {
    if (!isKeyRenderable(key as FactKey, stat?.box ?? 1)) continue;
    out[key as FactKey] = stat;
  }
  return out;
}

/** Names what opens the set for this child; grade-1 maths only once its first stage is open. */
function lockedLine(access: ContentAccess) {
  if (access.math) return 'locked';
  return grade1StageReady(1) ? 'lockedEnglishOrMaths' : 'lockedEnglish';
}

export function openDailyPractice(): void {
  // A level owns the screen (the daily run is a world dialog, never a level). A paused world
  // is fine: the VLM entry replaces the Milo dialog's content in the same shared <dialog>.
  // A child without math opens it from the English home, the world never active.
  if (!(getWorld().active || englishHomeOpen()) || isLevelRunning()) return;
  gameState.audio.unlock();
  const store = connectedStore();
  if (!store) {
    showToast('Trình duyệt chưa cho phép lưu. Tiến trình chỉ được giữ trong lần chơi này.');
    return;
  }
  const snapshot = store.getSnapshot();
  const today = dayNumber(Date.now());
  const learner = activeLearner();
  const access = contentAccessFor(learner);
  // A child without the big map's math opens it with English or with grade-1 maths.
  const grade1Maths = grade1MathsAllowed(learner) && anyGrade1StageReady();
  const viet1 = viet1Allowed(learner) && anyVietStageReady();
  const viet3 = viet3Allowed(learner) && anyViet3StageReady();
  const openers = access.math ? [DAILY_UNLOCK_LEVEL] : ['island'];
  if (grade1Maths) openers.push(GRADE1_MATHS_LEVEL);
  if (viet1) openers.push(VIET1_LEVEL);
  if (!openers.some((level) => dailyUnlocked(snapshot.levelProgress, level))) {
    openDialog(td('title'), `<p class="dialog-copy">${td(lockedLine(access))}</p>`, 'daily');
    return;
  }
  const seed = dailySeed(today, snapshot.profile.id);
  // English books (Phase 6 + two-modes Phase 4): the island opens when the
  // bridge quest is done (gameState.progress.questComplete), and the Look
  // gate opens on the same bridge (Phase 3's Look gate also requires it).
  // Until a book's gate is open the planner drops every key of that book,
  // and afterwards it caps English items at 2 per day. A child without math plays the
  // island from the English home, with no bridge to cross.
  const keys = planDailySet({
    stats: renderableStats(snapshot.factStats),
    today,
    seed,
    islandUnlocked: gameState.progress.questComplete || !access.math,
    lookUnlocked: gameState.progress.questComplete,
    access,
    grade1Maths,
    viet1,
    viet3,
  });
  if (keys.length === 0) {
    openDialog(td('title'), `<p class="dialog-copy">${td(lockedLine(access))}</p>`, 'daily');
    return;
  }
  // An iPad lets a page speak only after a tap that it was asked to speak in: this one.
  if (keys.some(isGrade1MathsKey) || keys.some(isVietKey)) unlockQuestionVoice();
  // The set stays the day's set; the items re-draw on each start of the day, so a set
  // left before an answer (nothing committed) never shows the same item again.
  const itemSeed = runStartSeeds.seedFor(`${snapshot.profile.id}:daily:${today}`, seed);
  startDailyRun(store, keys, today, itemSeed);
}

function startDailyRun(store: GameStore, keys: FactKey[], today: number, seed: number): void {
  const snapshot = store.getSnapshot();
  const alreadyCounted = dailyCountedToday(snapshot.daily, today);
  let day: DailyRunCommit | undefined;
  startPracticeRun({
    store,
    keys,
    seed,
    kind: 'daily',
    playKey: DAILY_PLAY_KEY,
    titleFor: (index, total) => `${td('title')} · ${td('itemOf', { n: index + 1, total })}`,
    alreadyCounted,
    dailyDay: today,
    lastRun: lastRunItems.begin(`${snapshot.profile.id}:daily`),
    // The answers and the day may only be written at a later try: the coins are shown when the
    // day is counted, not when the run ends.
    countFinish: async (s) => {
      day = await s.commitDailyRun(today);
      if (!day.counted) return;
      gameState.progress.coins += DAILY_FINISH_COINS;
      refreshHud();
    },
    onFinish: (earned) => showDailyFinish(store, day, earned),
    testHook: {
      install: installDailyTestHook,
      remove: () => {
        delete window.__daily;
      },
    },
  });
}

/** `day`: how the finished set counted; absent when it could not be written (yet). */
function showDailyFinish(
  store: GameStore,
  day: DailyRunCommit | undefined,
  earned: PracticeRunEarnings,
): void {
  const { daily, counted } = day ?? { daily: store.getSnapshot().daily, counted: false };
  // Closed after the last answer: counted as above, but no finish screen over
  // whatever the child opened next — one toast line instead, only when it paid.
  if (earned.closed) {
    if (counted) showToast(td('countedClosed', { coins: DAILY_FINISH_COINS }));
    return;
  }
  // R221.4: the finish screen splits the two coins — English answers pay E (S5),
  // the +10 finish bonus stays in T. R285/R286: the screen shows the coins
  // actually earned (tiered), never correctCount × 5.
  const coins = earned.coins + (counted ? DAILY_FINISH_COINS : 0);
  const eCoins = earned.eCoins;
  openDialog(
    td('finishTitle'),
    finishScreenHtml(
      daily,
      coins,
      eCoins,
      counted,
      earned.firstTry,
      earned.total,
      earned.replayTier,
    ),
    'daily',
  );
  byId('daily-back').onclick = () => {
    destroyPracticeRun();
    closeDialog();
  };
  gameState.audio.celebrate();
}
