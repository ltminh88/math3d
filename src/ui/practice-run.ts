// The shared practice run loop (phase 06, extracted from daily-practice.ts): a list of fact
// keys played in the shared dialog — skill keys through the step kit, × / : facts through
// the quiz dialog. Outcomes go through the session recorder (one batch), +5 coins per
// correct answer, no XP. Leaving mid-run keeps the answered items; the batch is committed
// either way. Daily and lesson both call it; only their title, note and finish differ —
// the caller passes those in, and the run calls back when it finishes.

import type { EnglishSkillId } from '../english/english-types';
import { type FactKey, isSkillKey, parseKey } from '../learning/fact-key';
import { NO_LAST_RUN } from '../learning/last-run-items';
import { COINS_PER_CORRECT, questionReward } from '../learning/scoring';
import { mulberry32 } from '../learning/seeded-rng';
import type { QuestionOutcome } from '../learning/session-recorder';
import { familyOfSkill } from '../practice/item-for-skill';
import { createQuizAnswerBatch } from '../quiz/quiz-answer-batch';
import { newId } from '../store/new-id';
import { closeDialog } from './dialog';
import { gameState } from './game-state';
import { refreshHud } from './hud';
import { onDialogClosed } from './on-dialog-closed';
import { renderEnglishItemStep } from './practice-run-english-step';
import { renderQuizItemStep } from './practice-run-quiz-step';
import { renderSkillItemStep } from './practice-run-skill-step';
import {
  dailyFinishOf,
  lastQuestionAnswered,
  type PracticeRunState,
  type StartPracticeRunOptions,
} from './practice-run-types';
import { commitDailyAnswers } from './progress-sync';
import { openReplayPayGate } from './replay-pay-gate';
import { trp } from './replay-pay-strings';
import { keepRunInHand } from './run-in-hand';

export { isKeyRenderable } from './practice-run-renderable';
export type { PracticeRunEarnings, PracticeRunState } from './practice-run-types';

let run: PracticeRunState | null = null;

/** The current run, or null. */
export const currentPracticeRun = (): PracticeRunState | null => run;

export function startPracticeRun(opts: StartPracticeRunOptions): PracticeRunState {
  const snapshot = opts.store.getSnapshot();
  const replay = openReplayPayGate(opts.store, opts.playKey);
  run = {
    keys: opts.keys,
    index: 0,
    plan: null,
    store: opts.store,
    batch: createQuizAnswerBatch({
      profileId: snapshot.profile.id,
      sessionNo: opts.store.nextSessionNo(),
      getStat: (key) => opts.store.getSnapshot().factStats[key],
      now: Date.now,
      newId,
    }),
    earnedCoins: 0,
    earnedECoins: 0,
    firstTryCount: 0,
    committed: false,
    rng: mulberry32(opts.seed ^ 0x9e3779b9),
    shown: [],
    signal: new AbortController(),
    current: null,
    kind: opts.kind,
    titleFor: opts.titleFor,
    alreadyCounted: opts.alreadyCounted ?? false,
    dailyDay: opts.dailyDay,
    answeredCurrent: false,
    countFinish: opts.countFinish,
    onFinish: opts.onFinish,
    testHook: opts.testHook,
    startNote: replay.tier === 'none' ? trp('noCoinsStart') : null,
    replay,
    lastRun: opts.lastRun ?? NO_LAST_RUN,
  };
  // An English item comes to the screen only once its code has been fetched.
  onDialogClosed(run.signal.signal, closeRun, () => !!run?.current);
  if (import.meta.env.MODE === 'test') opts.testHook?.install(() => run);
  renderItem();
  return run;
}

// The dialog was closed with its X: what the child opens next is left alone.
const closeRun = (): void => {
  void saveAnswered();
  destroyPracticeRun();
};

const onAnswered = (outcome: QuestionOutcome): void => {
  if (!run) return;
  // R285/R286 + R289: the one shared tier — questionReward pays nothing for
  // a revealed answer, so the batch, the optimistic wallet and the finish
  // screen agree (a revealed question used to pay +5 into the batch while
  // the HUD showed nothing). Practice pays no XP, so the tier only scales
  // the coins (5 / 2 / 0).
  const reward = questionReward(outcome, { xp: 0, coins: COINS_PER_CORRECT });
  run.batch.recordQuestion(outcome, reward);
  run.answeredCurrent = true;
  keepRunInHand(run.batch.soFar(), dailyFinishOf(run));
  void run.replay.played();
  if (outcome.correct) {
    if (outcome.firstTry) run.firstTryCount += 1;
    // S5: the optimistic wallet update follows the outcome's coin kind (E for English).
    if (outcome.coinKind === 'E') {
      run.earnedECoins += reward.coins;
      gameState.progress.eCoins += reward.coins;
    } else {
      run.earnedCoins += reward.coins;
      gameState.progress.coins += reward.coins;
    }
    refreshHud();
  }
};

const onNext = (): void => {
  if (!run) return;
  run.index += 1;
  if (run.index < run.keys.length) renderItem();
  else if (run.batch.size > 0) void finishRun();
  else destroyPracticeRun(); // every question was skipped, its code did not arrive: no practice
};

const callbacks = { onAnswered, onNext, onLeave: () => void leaveRun() };

function renderItem(): void {
  if (!run) return;
  run.answeredCurrent = false;
  const { keys, index } = run;
  const key = keys[index] as FactKey;
  const title = run.titleFor(index, keys.length);
  const isLast = index === keys.length - 1;
  run.current?.destroy();
  run.plan = null;
  if (isSkillKey(key)) {
    const parsed = parseKey(key);
    const id = parsed?.op === 'skill' ? parsed.id : '';
    // English Island (Phase 6): one English item in the shared dialog. The
    // widgets load lazily (dynamic import) so the daily dialog's chunk does
    // not carry them until the first English item is shown.
    if (familyOfSkill(id) === 'english') {
      void renderEnglishItemStep(key, id as EnglishSkillId, title, isLast, () => run, callbacks);
      return;
    }
    renderSkillItemStep(key, id, title, isLast, () => run, callbacks);
    return;
  }
  renderQuizItemStep(key, title, isLast, () => run, callbacks);
}

async function finishRun(closed = false): Promise<void> {
  if (!run || run.committed) return;
  const done = run;
  done.committed = true;
  done.replay.end();
  // The daily batch commit is the shared practice commit (facts + per-answer coins);
  // the caller adds only its own finish reward (countFinish) and screen (onFinish).
  await commitDailyAnswers(done.batch.finish(), done.countFinish);
  done.onFinish({
    coins: done.earnedCoins,
    eCoins: done.earnedECoins,
    firstTry: done.firstTryCount,
    total: done.keys.length,
    replayHalf: done.replay.half,
    replayTier: done.replay.tier ?? (done.replay.half ? 'half' : 'full'),
    closed,
  });
}

/** Saves the questions answered so far, and the one in hand when it was missed. When every
 * question already has its result, closing counts as finishing, screen aside. */
async function saveAnswered(): Promise<void> {
  if (!run || run.committed) return;
  if (lastQuestionAnswered(run)) return finishRun(true);
  run.committed = true;
  const { batch, current } = run;
  const missed = current?.missed() ?? null;
  if (missed) batch.recordQuestion(missed, { xp: 0, coins: 0 });
  if (batch.size > 0) await commitDailyAnswers(batch.finish());
}

async function leaveRun(): Promise<void> {
  const left = run;
  if (!left || left.committed) return;
  await saveAnswered();
  if (run !== left) return; // its X was pressed while the answers were being saved
  destroyPracticeRun();
  closeDialog();
}

/** Destroys the current run (if any) without committing — the finish screen's back button. */
export function destroyPracticeRun(): void {
  if (!run) return;
  run.current?.destroy();
  run.replay.end();
  run.signal.abort();
  if (import.meta.env.MODE === 'test') run.testHook?.remove();
  run = null;
}
