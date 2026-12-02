// One English run round (two-modes Phase 1, split from english-run.ts,
// move-only): plan the weakest skill, take a stored pack item when skill +
// kind match, else generate from the unit; mount the tap-only widget, run
// the miss budget (reveal after 3 misses, hints narrow the choices), and
// record the outcome. An abort mid-round destroys the widget, records
// nothing, and reports `aborted: true`.
import type { EnglishAttempt } from '../../english/engine/answer-check';
import { checkAnswer } from '../../english/engine/answer-check';
import { englishWrongFeedback } from '../../english/engine/english-wrong-feedback';
import { generateItem } from '../../english/engine/item-generators';
import type { ItemPlanner, PlannedRound } from '../../english/engine/item-planner';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english/english-types';
import { skillKey } from '../../learning/fact-key';
import type { QuestionOutcome } from '../../learning/session-recorder';
import { skillTierOf } from '../../learning/skill-tiers';
import type { LevelLearning } from '../../levels/shared/level-types';
import { StepMissBudget } from '../../levels/shared/step-miss-budget';
import { appSettings } from '../../store/app-settings';
import { kindTraits } from './english-kind-traits';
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
  | { readonly aborted: false; readonly last: PlannedRound; readonly correct: boolean };

export async function playEnglishRound(ctx: EnglishRoundContext): Promise<EnglishRoundResult> {
  const { shell, learning } = ctx;
  const planned = ctx.planner.next(ctx.last);
  const tier = skillTierOf(learning.stats()[`sk:${planned.skillId}`]);
  // 1A: a review round drills an earlier skill from that skill's own unit —
  // the current unit has no words in the earlier skill's range, so
  // generating from it would throw on an empty pool.
  const unit =
    planned.source === 'review' ? (ctx.reviewUnitFor?.(planned.skillId) ?? ctx.unit) : ctx.unit;
  // A stored pack item joins when its skill + kind match the planned round.
  const packIndex = ctx.packItems.findIndex(
    (p, i) => !ctx.usedPack.has(i) && p.skillId === planned.skillId && p.kind === planned.kind,
  );
  let item: EnglishItem;
  if (packIndex >= 0) {
    ctx.usedPack.add(packIndex);
    item = ctx.packItems[packIndex] as EnglishItem;
  } else {
    item = generateItem(planned.skillId, planned.kind, tier, unit, learning.rng);
  }
  const budget = new StepMissBudget();
  const startedAt = performance.now();
  const wrongAnswers: number[] = [];
  /** R285/R286: a failed trace drag has no picked answer, so it is recorded
   * as this marker in wrongAnswers — only its COUNT matters for the tier.
   * The outcome also carries bare wrongAttempts so the marker never
   * reaches the errs list (which feeds the distractor error bank). */
  const TRACE_MISS = -1;
  shell.roundEl.textContent = tei('roundOf', { n: ctx.round + 1, total: ctx.total });
  ctx.setLive({
    round: ctx.round + 1,
    total: ctx.total,
    done: false,
    skillId: planned.skillId,
    item,
    hintRung: 0,
  });
  shell.feedback.textContent = '';
  shell.nextButton.hidden = true;
  // R143: the hint is usable before the first miss — a button disabled
  // until the first mistake is why "Gợi ý" looked dead when tapped.
  shell.hintButton.disabled = false;

  let widget: EnglishWidget | null = null;
  const hooks: EnglishWidgetHooks = {
    onAttempt: (attempt: EnglishAttempt) => {
      // R285/R286: the pad reports its total failed drags at finish — each
      // one counts as a wrong attempt for the tier (1 = half, 2+ = none).
      if (attempt.kind === 'trace-letter')
        for (let i = 0; i < attempt.misses; i++) wrongAnswers.push(TRACE_MISS);
      const checked = checkAnswer(item, attempt);
      if (checked.correct) return { correct: true, reveal: false };
      if (checked.wrongPickIndex !== null) wrongAnswers.push(checked.wrongPickIndex);
      if (budget.miss()) {
        widget?.revealAnswer();
        widget?.showGloss();
        shell.say(tei('revealed'));
        shell.hintButton.disabled = true;
        shell.nextButton.hidden = false;
        return { correct: false, reveal: true };
      }
      shell.say(tei(englishWrongFeedback(item)));
      shell.hintButton.disabled = false;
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
      ctx.setLive({
        round: ctx.round + 1,
        total: ctx.total,
        done: false,
        skillId: planned.skillId,
        item,
        hintRung: Math.max(budget.hint.rung, 1),
      });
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
    if (!widget || shell.nextButton.hidden === false) return;
    const rung = budget.takeHint(2);
    ctx.setLive({
      round: ctx.round + 1,
      total: ctx.total,
      done: false,
      skillId: planned.skillId,
      item,
      hintRung: rung,
    });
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
  // R285/R286: a demo-assisted trace pays nothing — on trace a hint always
  // plays a demo, so count it as the second wrong when the misses alone
  // would still pay (0–1 misses). The box does not advance either: the
  // correct step is not clean when usedHint is set.
  const wrongs =
    item.kind === 'trace-letter' && result.usedHint && wrongAnswers.length < 2
      ? [...wrongAnswers, ...Array.from({ length: 2 - wrongAnswers.length }, () => TRACE_MISS)]
      : wrongAnswers;
  const outcome: QuestionOutcome = {
    factKey: skillKey(planned.skillId),
    ms: Math.round(performance.now() - startedAt),
    correct: result.correct,
    // R285/R286: the budget never misses for trace, so firstTry must also
    // require no failed drag — a letter finished after failed drags is not
    // a clean first try (no Leitner box up, no full reward).
    firstTry: result.firstTry && wrongs.length === 0,
    usedHint: result.usedHint,
    wrongAnswers: wrongs,
    // R285/R286: trace misses have no picked answer — bare wrong attempts
    // keep the TRACE_MISS markers out of the errs list.
    ...(item.kind === 'trace-letter' ? { wrongAttempts: wrongs.map(() => ({})) } : {}),
  };
  learning.record(outcome);
  widget.destroy();
  shell.itemArea.textContent = '';
  return { aborted: false, last: planned, correct: result.correct };
}
