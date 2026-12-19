// One English run round: plan the weakest skill, take a stored pack item when skill +
// kind match, else generate from the unit; mount the tap-only widget, run the miss
// budget (reveal after 3 misses or the kind's own limit), and record it. An abort
// mid-round destroys the widget, records nothing, and reports `aborted: true`.
import type { EnglishAttempt } from '../../english/engine/answer-check';
import { checkAnswer } from '../../english/engine/answer-check';
import { englishItemFingerprint } from '../../english/engine/english-item-fingerprint';
import { englishWrongFeedback } from '../../english/engine/english-wrong-feedback';
import { freshPlannedItem, playablePackItem } from '../../english/engine/fresh-english-item';
import { valueCheckSceneFingerprint } from '../../english/engine/items/value-check-item';
import { pickPackItem } from '../../english/engine/pack-item-pick';
import type { EnglishItem } from '../../english/english-types';
import { skillKey } from '../../learning/fact-key';
import { mergeAvoid } from '../../learning/last-run-items';
import { rewardPolicyFor } from '../../learning/reward-policy';
import { traceTier } from '../../learning/scoring';
import type { QuestionOutcome } from '../../learning/session-recorder';
import { skillTierOf } from '../../learning/skill-tiers';
import { StepMissBudget } from '../../levels/shared/step-miss-budget';
import { appSettings } from '../../store/app-settings';
import { activeLearner } from '../active-learner';
import { autoHelpAfterMisses, kindTraits, placedTilesForTier } from './english-kind-traits';
import { runHintStep } from './english-run-hint';
import type { EnglishRoundContext, EnglishRoundResult } from './english-run-round-types';
import { tei } from './english-strings';
import type { EnglishWidget, EnglishWidgetHooks } from './english-widget-layout';
import { mountWidget } from './english-widget-mount';

export async function playEnglishRound(ctx: EnglishRoundContext): Promise<EnglishRoundResult> {
  const { shell, learning } = ctx;
  const planned = ctx.planner.next(ctx.last);
  const stat = learning.stats()[`sk:${planned.skillId}`];
  const tier = skillTierOf(stat);
  // 1A: a review round drills an earlier skill from that skill's own unit —
  // the current unit has no words in the earlier skill's range, so
  // generating from it would throw on an empty pool.
  const unit =
    planned.source === 'review' ? (ctx.reviewUnitFor?.(planned.skillId) ?? ctx.unit) : ctx.unit;
  // A stored pack item joins when its skill + kind (and picture fill or not) match the
  // round and it belongs to this stage or an earlier one, preferring one this child has
  // not seen yet so surplus items rotate in. The previous run's items come last:
  // they return only after older ones, and this run's never before them.
  const seen = mergeAvoid(stat?.seen ?? [], ctx.lastRun.previous, ctx.shown);
  const packIndex = pickPackItem(ctx.packRefItems, ctx.usedPack, planned, seen, ctx.packGate);
  let item: EnglishItem;
  if (packIndex >= 0) {
    ctx.usedPack.add(packIndex);
    item = playablePackItem(ctx.packItems[packIndex] as EnglishItem, learning.rng, seen);
  } else {
    item = freshPlannedItem(planned, tier, unit, learning.rng, seen).item;
  }
  // A pack item is remembered too, so a generated twin does not follow it; by its `img:` refs,
  // so it stays one item whether its pictures had arrived or not. A value-check round
  // remembers the answer scene it drew instead: the next play of the unit reads it back
  // from `seen` and draws a different one (the item itself is one per unit either way).
  const seenFingerprint =
    item.kind === 'value-check'
      ? valueCheckSceneFingerprint(item, item.scenes?.[item.answer ?? -1] as string)
      : englishItemFingerprint(
          packIndex >= 0 ? (ctx.packRefItems[packIndex] as EnglishItem) : item,
        );
  ctx.shown.push(seenFingerprint);
  // Recorded at show time: a run left early still counts as the previous run.
  ctx.lastRun.record(seenFingerprint);
  const budget = new StepMissBudget();
  const startedAt = performance.now();
  const wrongAnswers: number[] = [];
  /** R289: failed trace drags never reach the budget (the pad reports them
   * at finish), so the round counts them here for the tier — apart from
   * `wrongAnswers`, which only ever holds real picks. */
  let traceMisses = 0;
  let placedTiles = 0;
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
  ctx.onRound?.(ctx.round, item.kind);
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
  let solved = false;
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
        shell.showNext();
        return { correct: false, reveal: true };
      }
      shell.hintButton.disabled = false;
      if (budget.hint.wrongAttempts === autoHelpAt) {
        budget.noteAssisted();
        placedTiles += 1;
        showRung(Math.max(budget.hint.rung, 1));
        shell.say(tei('spellLetterPlaced'));
        return { correct: false, reveal: false, help: true };
      }
      shell.say(tei(englishWrongFeedback(item)));
      return { correct: false, reveal: false };
    },
    onSolved: () => {
      shell.say(tei('correct'));
      if (!solved) ctx.onSolved?.();
      solved = true;
      widget?.showGloss();
      shell.hintButton.disabled = true;
      shell.showNext();
    },
    onAudioNotice: (notice) => shell.say(tei(notice)),
    // R246 (3): the pad reports a demo-assisted finish — the round is
    // recorded as hint-assisted (no first try, no Leitner box up), and the
    // live rung shows a hint was used so e2e can observe it.
    onHintUsed: () => {
      budget.noteAssisted();
      showRung(Math.max(budget.hint.rung, 1));
    },
  };
  // Tier 3 listen-only: hide the word once audio exists for it.
  const hideWord =
    item.kind === 'listen-pick-picture' &&
    item.listenOnly === true &&
    ctx.speaker.isAvailable(item.word);
  widget = mountWidget(item, hooks, ctx.speech, hideWord);
  shell.itemArea.appendChild(widget.element);
  if (!appSettings.get().sound) ctx.speech.promptMutedOnce();

  shell.hintButton.onclick = () => {
    if (!widget || anyMissPaysNothing || shell.nextButton.hidden === false) return;
    const rung = budget.takeHint(2);
    showRung(rung);
    const step = runHintStep(item, rung, widget);
    if (step.placed) placedTiles += 1;
    shell.say(tei(step.message));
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
    placedTiles: placedTilesForTier(item, placedTiles),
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
    seenFingerprint,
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
