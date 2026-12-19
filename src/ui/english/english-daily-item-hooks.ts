// The answer side of one English daily item: the miss budget's hooks and
// the finish chrome they share (record once, pay the tiered E coins, show
// Next). english-daily-item.ts draws the item, mounts the widget and owns
// the dialog's buttons; everything that happens when the child answers
// lives here, with the item's own running state.
import type { EnglishAttempt } from '../../english/engine/answer-check';
import { checkAnswer } from '../../english/engine/answer-check';
import { englishWrongFeedback } from '../../english/engine/english-wrong-feedback';
import type { EnglishItem, EnglishSkillId } from '../../english/english-types';
import {
  COINS_PER_CORRECT,
  englishCoinsPopText,
  questionReward,
  traceTier,
} from '../../learning/scoring';
import type { QuestionOutcome } from '../../learning/session-recorder';
import type { StepMissBudget } from '../../levels/shared/step-miss-budget';
import { activeLearner } from '../active-learner';
import { td } from '../daily-practice-strings';
import { gameState } from '../game-state';
import { englishDailyOutcome } from './english-daily-outcome';
import { setEnglishRunLive } from './english-run';
import { tei } from './english-strings';
import type { EnglishWidget, EnglishWidgetHooks } from './english-widget-layout';
import { revealNextButton } from './next-button-reveal';

export interface EnglishDailyItemCallbacks {
  /** The item is finished (solved or revealed): record it and pay the per-answer coins. */
  onAnswered(outcome: QuestionOutcome): void;
  /** The child asked for the next item (or the results, on the last one). */
  onNext(): void;
  /** The child left mid-item (unfinished: nothing is recorded for it). */
  onLeave(): void;
}

/** The widget hooks for one daily item, over the dialog chrome the caller mounted. */
export function englishDailyHooks(deps: {
  item: EnglishItem;
  skillId: EnglishSkillId;
  isLast: boolean;
  fingerprint: number;
  budget: StepMissBudget;
  startedAt: number;
  hintButton: HTMLButtonElement;
  nextButton: HTMLButtonElement;
  say(text: string, tone?: 'success' | 'gentle' | ''): void;
  clearLive(): void;
  /** The mounted widget, once the caller has it: the hooks are built first. */
  widget(): EnglishWidget | null;
  cb: EnglishDailyItemCallbacks;
}): EnglishWidgetHooks {
  const {
    item,
    skillId,
    isLast,
    fingerprint,
    budget,
    startedAt,
    hintButton,
    nextButton,
    say,
    clearLive,
    widget,
    cb,
  } = deps;
  const wrongAnswers: number[] = [];
  /** R289: failed trace drags never reach the budget — counted here for the tier. */
  let traceMisses = 0;
  let recorded = false;

  // The finish chrome mirrors daily-skill-item.ts: record once (solved or
  // revealed), pay the tiered E coins on a solve, then show Next.
  const finish = (correct: boolean): void => {
    if (recorded) return;
    recorded = true;
    const result = budget.result();
    // R289/R290: the tier reads missCount — the shared traceTier (scoring.ts)
    // is also used by the English island round (a demo-assisted trace pays
    // nothing, like on the island).
    const { missCount, firstTry } = traceTier({
      budgetMisses: result.misses,
      traceMisses,
      isTrace: item.kind === 'trace-letter',
      usedHint: result.usedHint,
      firstTry: result.firstTry,
    });
    const outcome = englishDailyOutcome({
      skillId,
      kind: item.kind,
      learner: activeLearner(),
      ms: Math.round(performance.now() - startedAt),
      correct,
      firstTry,
      usedHint: result.usedHint,
      wrongAnswers,
      missCount,
      seenFingerprint: fingerprint,
    });
    cb.onAnswered(outcome);
    say(tei(correct ? 'correct' : 'revealed'), correct ? 'success' : 'gentle');
    hintButton.disabled = true;
    clearLive();
    if (correct) {
      gameState.audio.correct();
    } else gameState.audio.hint();
    nextButton.textContent = isLast ? td('seeResult') : td('next');
    if (correct) {
      // R289: the pop shows the E coins actually paid — 2 on a second try,
      // nothing at the zero tier. It must be appended AFTER the label above:
      // setting textContent wipes every child, pop included.
      const reward = questionReward(outcome, { xp: 0, coins: COINS_PER_CORRECT });
      if (reward.coins > 0) {
        const pop = document.createElement('b');
        pop.className = 'reward-pop';
        pop.textContent = englishCoinsPopText(reward.coins);
        nextButton.append(pop);
        pop.addEventListener('animationend', () => pop.remove());
      }
    }
    revealNextButton(nextButton, document);
    nextButton.focus({ preventScroll: true });
  };

  const hooks: EnglishWidgetHooks = {
    onAttempt: (attempt: EnglishAttempt) => {
      if (attempt.kind === 'trace-letter') traceMisses += attempt.misses;
      const checked = checkAnswer(item, attempt);
      if (checked.correct) return { correct: true, reveal: false };
      if (checked.wrongPickIndex !== null) wrongAnswers.push(checked.wrongPickIndex);
      if (budget.miss()) {
        widget()?.revealAnswer();
        widget()?.showGloss();
        hintButton.disabled = true;
        finish(false);
        return { correct: false, reveal: true };
      }
      say(tei(englishWrongFeedback(item)), 'gentle');
      hintButton.disabled = false;
      gameState.audio.hint();
      return { correct: false, reveal: false };
    },
    onSolved: () => {
      widget()?.showGloss();
      finish(true);
    },
    onAudioNotice: (notice) => say(tei(notice), 'gentle'),
    // R246 (3): the pad reports a demo-assisted finish — same as the island
    // run: the round is recorded as hint-assisted, never first-try.
    onHintUsed: () => {
      budget.noteAssisted();
      setEnglishRunLive({
        round: 1,
        total: 1,
        done: false,
        skillId,
        item,
        hintRung: Math.max(budget.hint.rung, 1),
      });
    },
  };
  return hooks;
}
