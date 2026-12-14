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
import { skillTierOf } from '../learning/skill-tiers';
import { dialogRenderable, familyOfSkill, itemForSkill } from '../practice/item-for-skill';
import { createQuizAnswerBatch } from '../quiz/quiz-answer-batch';
import { newId } from '../store/new-id';
import { closeDialog } from './dialog';
import { gameState } from './game-state';
import { refreshHud } from './hud';
import { byId } from './icons';
import { isEnglishKeyRenderable, renderEnglishItemStep } from './practice-run-english-step';
import { renderQuizItemStep } from './practice-run-quiz-step';
import { renderSkillItemStep } from './practice-run-skill-step';
import type { PracticeRunState, StartPracticeRunOptions } from './practice-run-types';
import { commitDailyAnswers } from './progress-sync';
import { openReplayPayGate } from './replay-pay-gate';
import { trp } from './replay-pay-strings';

export type { PracticeRunEarnings, PracticeRunState } from './practice-run-types';

let run: PracticeRunState | null = null;

/** The current run, or null. */
export function currentPracticeRun(): PracticeRunState | null {
  return run;
}

/**
 * True when one fact key can be shown in the shared dialog — judged on the ITEM, never
 * on the skill's family (phase 04, le 21/11 11:01): a table fact always renders (the quiz
 * dialog); a skill renders when its generated item has no scene, or its scene kind has
 * a renderer. An unknown id throws in itemForSkill and is dropped, never breaking the
 * dialog open. Daily filters its pool with this; lesson planning passes it per key.
 */
export function isKeyRenderable(key: FactKey, box: number): boolean {
  if (!isSkillKey(key)) return true;
  const parsed = parseKey(key);
  const id = parsed?.op === 'skill' ? parsed.id : '';
  // English Island (Phase 6): an English skill renders when its generator can
  // build an item for it from its home unit (practice-run-english-step.ts).
  if (familyOfSkill(id) === 'english') return isEnglishKeyRenderable(id, box);
  try {
    const item = itemForSkill(id, mulberry32(0), skillTierOf({ box }));
    return dialogRenderable(item);
  } catch {
    return false;
  }
}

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
    onFinish: opts.onFinish,
    testHook: opts.testHook,
    startNote: replay.tier === 'none' ? trp('noCoinsStart') : null,
    replay,
    lastRun: opts.lastRun ?? NO_LAST_RUN,
  };
  byId<HTMLDialogElement>('dialog').addEventListener('close', onDialogClosed, { once: true });
  if (import.meta.env.MODE === 'test') opts.testHook?.install(() => run);
  renderItem();
  return run;
}

const onDialogClosed = (): void => {
  if (!run) return;
  if (run.committed) destroyPracticeRun();
  else void leaveRun();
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
  if (run.index >= run.keys.length) void finishRun();
  else renderItem();
};

const callbacks = { onAnswered, onNext, onLeave: () => void leaveRun() };

function renderItem(): void {
  if (!run) return;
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

async function finishRun(): Promise<void> {
  if (!run || run.committed) return;
  run.committed = true;
  run.replay.end();
  const { batch, onFinish } = run;
  // The daily batch commit is the shared practice commit (facts + per-answer coins);
  // the caller's onFinish adds only its own finish reward and screen.
  await commitDailyAnswers(batch.finish());
  onFinish({
    coins: run.earnedCoins,
    eCoins: run.earnedECoins,
    firstTry: run.firstTryCount,
    total: run.keys.length,
    replayHalf: run.replay.half,
    replayTier: run.replay.tier ?? (run.replay.half ? 'half' : 'full'),
  });
}

async function leaveRun(): Promise<void> {
  if (!run || run.committed) return;
  run.committed = true;
  const { batch, current } = run;
  const missed = current?.missed() ?? null;
  if (missed) batch.recordQuestion(missed, { xp: 0, coins: 0 });
  if (batch.size > 0) await commitDailyAnswers(batch.finish());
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
