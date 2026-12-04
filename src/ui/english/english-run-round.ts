// One English run round (two-modes Phase 1, split from english-run.ts,
// move-only): plan the weakest skill, take a stored pack item when skill +
// kind match, else generate from the unit; mount the tap-only widget, run
// the miss budget (reveal after 3 misses or the kind's own limit, hints narrow the choices), and
// record the outcome. An abort mid-round destroys the widget, records
// nothing, and reports `aborted: true`.
import type { EnglishAttempt } from '../../english/engine/answer-check';
import { checkAnswer } from '../../english/engine/answer-check';
import { englishWrongFeedback } from '../../english/engine/english-wrong-feedback';
import { generateItem } from '../../english/engine/item-generators';
import type { ItemPlanner, PlannedRound } from '../../english/engine/item-planner';
import type {
  EnglishBookId,
  EnglishItem,
  EnglishSkillId,
  EnglishUnit,
} from '../../english/english-types';
import { skillKey } from '../../learning/fact-key';
import { type RewardPolicy, rewardPolicyFor } from '../../learning/reward-policy';
import { traceTier } from '../../learning/scoring';
import type { QuestionOutcome } from '../../learning/session-recorder';
import { skillTierOf } from '../../learning/skill-tiers';
import type { LevelLearning } from '../../levels/shared/level-types';
import { StepMissBudget } from '../../levels/shared/step-miss-budget';
import { appSettings } from '../../store/app-settings';
import { activeLearner } from '../active-learner';
import { autoHelpAfterMisses, kindTraits } from './english-kind-traits';
import type { EnglishRunLive } from './english-run';
import type { EnglishRunSpeech } from './english-run-speech';
import type { EnglishRunShell } from './english-run-widgets';
import type { EnglishSpeaker } from './english-speaker';
import { tei } from './english-strings';
import type { EnglishWidget, EnglishWidgetHooks } from './english-widget-layout';
import { mountWidget } from './english-widget-mount';

export interface EnglishRoundContext {
  /** 0-based round index. */
  readonly round: number;
  readonly total: number;
  readonly planner: ItemPlanner;
  readonly last: PlannedRound | null;
  readonly unit: EnglishUnit;
  readonly bookId: EnglishBookId;
  /**
   * The unit that owns an earlier skill, for review rounds (1A): the round
   * drills the skill from its own unit's words, not the current unit's.
   */
  readonly reviewUnitFor?: (skillId: EnglishSkillId) => EnglishUnit;
  readonly learning: LevelLearning;
  readonly packItems: EnglishItem[];
  readonly usedPack: Set<number>;
  readonly shell: EnglishRunShell;
  readonly speaker: EnglishSpeaker;
  readonly speech: EnglishRunSpeech;
  readonly aborted: () => boolean;
  readonly setLive: (next: EnglishRunLive) => void;
}

export type EnglishRoundResult =
  | { readonly aborted: true; readonly last: PlannedRound }
  | {
      readonly aborted: false;
      readonly last: PlannedRound;
      readonly correct: boolean;
      readonly rewardPolicy: RewardPolicy;
    };

export async function playEnglishRound(ctx: EnglishRoundContext): Promise<EnglishRoundResult> {
  const { shell, learning } = ctx;
  const planned = ctx.planner.next(ctx.last);
  const tier = skillTierOf(learning.stats()[`sk:${planned.skillId}`]);
  // 1A: a review round drills an earlier skill from that skill's own unit —
  // the current unit has no words in the earlier skill's range, so
  // generating from it would throw on an empty pool.
  const unit =
    planned.source === 'review' ? (ctx.reviewUnitFor?.(planned.skillId) ?? ctx.unit) : ctx.unit;
  // A stored pack item joins when its skill + kind (and picture fill or not) match the round.
  const optionPictures = planned.optionPictures === true;
  const packIndex = ctx.packItems.findIndex(
    (p, i) =>
      !ctx.usedPack.has(i) &&
      p.skillId === planned.skillId &&
      p.kind === planned.kind &&
      (p.kind === 'fill-pattern' && p.optionPictures !== undefined) === optionPictures,
  );
  let item: EnglishItem;
  if (packIndex >= 0) {
    ctx.usedPack.add(packIndex);
    item = ctx.packItems[packIndex] as EnglishItem;
  } else {
    item = generateItem(planned.skillId, planned.kind, tier, unit, learning.rng, {
      optionPictures,
    });
  }
  const budget = new StepMissBudget();
  const startedAt = performance.now();
  const wrongAnswers: number[] = [];
  /** R289: failed trace drags never reach the budget (the pad reports them
   * at finish), so the round counts them here for the tier — apart from
   * `wrongAnswers`, which only ever holds real picks. */
  let traceMisses = 0;
  shell.roundEl.textContent = tei('roundOf', { n: ctx.round + 1, total: ctx.total });
  const showRung = (hintRung: number) =>
    ctx.setLive({
      round: ctx.round + 1,
      total: ctx.total,
      done: false,
      skillId: planned.skillId,
      item,
      hintRung,
    });
  showRung(0);
  shell.feedback.textContent = '';
  shell.nextButton.hidden = true;
  // R143: the hint is usable before the first miss — a button disabled
  // until the first mistake is why "Gợi ý" looked dead when tapped.
  shell.hintButton.disabled = false;
  const { anyMissPaysNothing, revealAfterMisses } = kindTraits(item.kind);
  const autoHelpAt = autoHelpAfterMisses(item);
  shell.hintButton.hidden = anyMissPaysNothing;

  let widget: EnglishWidget | null = null;
  const hooks: EnglishWidgetHooks = {
    onAttempt: (attempt: EnglishAttempt) => {
      // R289: the pad reports its total failed drags at finish — each one
      // counts as a wrong attempt for the tier (1 = half, 2+ = none).
      if (attempt.kind === 'trace-letter') traceMisses += attempt.misses;
      const checked = checkAnswer(item, attempt);
      if (checked.correct) return { correct: true, reveal: false };
      if (checked.wrongPickIndex !== null) wrongAnswers.push(checked.wrongPickIndex);
      if (budget.miss(revealAfterMisses)) {
        widget?.revealAnswer();
        widget?.showGloss();
        shell.say(tei(revealAfterMisses === 2 ? 'revealedAfterTwo' : 'revealed'));
        shell.hintButton.disabled = true;
        shell.nextButton.hidden = false;
        return { correct: false, reveal: true };
      }
      shell.hintButton.disabled = false;
      if (budget.hint.wrongAttempts === autoHelpAt) {
        budget.noteAssisted();
        showRung(Math.max(budget.hint.rung, 1));
        shell.say(tei('spellLetterPlaced'));
        return { correct: false, reveal: false, help: true };
      }
      shell.say(tei(englishWrongFeedback(item)));
      return { correct: false, reveal: false };
    },
    onSolved: () => {
      shell.say(tei('correct'));
      widget?.showGloss();
      shell.hintButton.disabled = true;
      shell.nextButton.hidden = false;
    },
    // R246 (3): the pad reports a demo-assisted finish — the round is
    // recorded as hint-assisted (no first try, no Leitner box up), and the
    // live rung shows a hint was used so e2e can observe it.
    onHintUsed: () => {
      budget.noteAssisted();
      showRung(Math.max(budget.hint.rung, 1));
    },
  };
  // Tier 3 listen-only (3B): hide the word once audio exists for it.
  const hideWord =
    item.kind === 'listen-pick-picture' &&
    item.listenOnly === true &&
    ctx.speaker.isAvailable(item.word);
  widget = mountWidget(item, hooks, ctx.speech.onSpeak, hideWord);
  shell.itemArea.appendChild(widget.element);
  if (!appSettings.get().sound) ctx.speech.promptMutedOnce();

  shell.hintButton.onclick = () => {
    if (!widget || anyMissPaysNothing || shell.nextButton.hidden === false) return;
    const rung = budget.takeHint(2);
    showRung(rung);
    if (rung === 1) {
      // R143: on a word-order item the first hint must do something visible,
      // not just a line of encouragement — it places the first word. The
      // traits table drives which kinds help here (only order-words today).
      if (kindTraits(item.kind).helpOnceOnRung1) widget.helpOnce();
      shell.say(tei('hintEncourage'));
    } else if (rung === 2) {
      widget.helpOnce();
      shell.say(tei('hintNarrowed'));
    }
    shell.hintButton.disabled = budget.hint.rung >= 2;
  };

  await shell.waitNext();
  // Aborted mid-round: the round is not recorded.
  if (ctx.aborted()) {
    widget.destroy();
    shell.itemArea.textContent = '';
    return { aborted: true, last: planned };
  }

  const result = budget.result();
  // R289/R290: the tier reads `missCount`, kept apart from `wrongAnswers` —
  // the box and the error bank see only real picks (no phantom attempts, no
  // box drop for a demo-assisted letter). The shared traceTier (scoring.ts)
  // is also used by the English daily item.
  const { missCount, firstTry } = traceTier({
    budgetMisses: result.misses,
    traceMisses,
    isTrace: item.kind === 'trace-letter',
    anyMissPaysNothing,
    usedHint: result.usedHint,
    firstTry: result.firstTry,
  });
  const rewardPolicy = rewardPolicyFor(activeLearner(), item.kind, ctx.bookId);
  const outcome: QuestionOutcome = {
    factKey: skillKey(planned.skillId),
    ms: Math.round(performance.now() - startedAt),
    correct: result.correct,
    // The budget never misses for trace, so firstTry must also require no
    // failed drag — a letter finished after failed drags is not a clean
    // first try (no Leitner box up, no full reward).
    firstTry,
    usedHint: result.usedHint,
    wrongAnswers,
    missCount,
    rewardPolicy,
  };
  learning.record(outcome);
  widget.destroy();
  shell.itemArea.textContent = '';
  return {
    aborted: false,
    last: planned,
    correct: result.correct,
    rewardPolicy,
  };
}
