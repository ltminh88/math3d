// Runs the numberfort: round setup with the kit step card (number pad, choices, toggles +
// Xong, Đúng/Sai) over the round's scene picture, answers checked by the reasoning round
// flow, hints, the reveal after three misses, rewards, then the hand-over to the
// celebration. The scene picture comes from the dialog-scene registry (phases 04/16/17);
// the step card renders the item's story/steps through its family's prompt renderer.

import { shouldOfferHint } from '../../learning/hint-ladder';
import type { QuestionOutcome } from '../../learning/session-recorder';
import type { ItemPicture } from '../../ui/daily-item-picture';
import type { StepAnswerEvent, StepCard } from '../../ui/kit/step-card';
import { createLevelRunTally } from '../shared/level-run-tally';
import type { LevelContext } from '../shared/level-types';
import { LAST_REASONING_RUNG, type ReasoningRoundFlow } from '../shared/reasoning-round-flow';
import type { ReasoningRoundPlan } from '../shared/reasoning-round-slot';
import { HintWait } from './hint-wait';
import type { NumberfortPanel, StageWords } from './numberfort-panel';
import type { NumberfortRoundHooks } from './numberfort-round-hooks';
import { numberfortWrongText, openNumberfortRound } from './numberfort-round-presentation';
import type { NumberfortStrings } from './numberfort-strings';

export class NumberfortRoundController {
  private readonly hintWait = new HintWait();
  private card: StepCard | null = null;
  private picture: ItemPicture | undefined;
  private flow: ReasoningRoundFlow | null = null;
  private index = 0;
  private readonly tally = createLevelRunTally();

  constructor(
    private readonly ctx: LevelContext,
    private readonly cs: NumberfortStrings,
    private readonly rounds: readonly ReasoningRoundPlan[],
    private readonly panel: NumberfortPanel,
    private readonly hooks: NumberfortRoundHooks,
    /** Of a level that plays its own stages in the castle; absent = the castle's. */
    private readonly stageWords?: StageWords,
  ) {}

  /** The round's step card (keys reach its buttons through it). */
  get cardElement(): HTMLElement | null {
    return this.card?.element ?? null;
  }

  /** The live round's plan (the test hook reads its skill and item). */
  get plan(): ReasoningRoundPlan | undefined {
    return this.rounds[this.index];
  }

  /** All rounds' plans, in run order (the test hook lists their skills). */
  get plans(): readonly ReasoningRoundPlan[] {
    return this.rounds;
  }

  /** The live round's flow (the test hook reads its hint rung and done flag). */
  get roundFlow(): ReasoningRoundFlow | null {
    return this.flow;
  }

  get round(): number {
    return this.index;
  }

  get total(): number {
    return this.rounds.length;
  }

  get done(): boolean {
    return this.index >= this.rounds.length;
  }

  /** The live step's index (the card and the flow advance together). */
  currentStep(): number {
    return this.card?.currentStep() ?? 0;
  }

  startRound(): void {
    const plan = this.plan;
    if (!plan) return;
    const opened = openNumberfortRound({
      ctx: this.ctx,
      cs: this.cs,
      panel: this.panel,
      plan,
      index: this.index,
      total: this.total,
      previousCard: this.card,
      onAnswer: (event) => this.answer(event),
      stageWords: this.stageWords,
    });
    this.flow = opened.flow;
    this.card = opened.card;
    this.picture = opened.picture;
    this.hintWait.stepOpens(plan.item, 0);
    this.ctx.announce(opened.announcement);
    this.hooks.onRoundShown?.(opened.card.element, plan);
  }

  private answer(event: StepAnswerEvent): void {
    const flow = this.flow;
    if (!flow) return;
    const result = flow.answer(event);
    if (result.verdict === 'ignored') return;
    this.hintWait.childIsBusy();
    if (result.verdict === 'wrong') {
      // R42: a per-skill explanation when the mistake is recognised (R35);
      // otherwise the generic sentence. flow.answer already counted this
      // miss, so wrongAttempts is 1 on the first miss and 2 on the second.
      const text = numberfortWrongText(this.cs, this.plan, event, flow.hint.wrongAttempts);
      this.panel.setFeedback(text, 'gentle');
      this.panel.offerHint(shouldOfferHint(flow.hint, 0));
      this.ctx.audio.hint();
      this.ctx.announce(text);
      return;
    }
    const revealed = result.verdict === 'revealed';
    this.picture?.after(event.stepIndex + 1);
    if (revealed) {
      // Third miss on this step: after the card has handled this try, show this step's answer.
      const card = this.card;
      const stepIndex = event.stepIndex;
      queueMicrotask(() => {
        if (card && card === this.card && card.currentStep() === stepIndex) card.reveal();
      });
    }
    if (!result.outcome) {
      // A new step: its own hints from rung 1 (the last step's hint no longer applies).
      const text = this.cs(revealed ? 'revealed' : 'correctStep');
      const next = this.hooks.nextStepAloud?.(event.stepIndex + 1) ?? '';
      this.hintWait.stepOpens(flow.plan.item, event.stepIndex + 1);
      this.panel.clearHint();
      this.panel.hint.disabled = false;
      this.panel.setFeedback(text, revealed ? 'gentle' : 'success');
      if (revealed) {
        this.ctx.audio.hint();
        this.ctx.announce(next ? `${text} ${next}` : text);
      } else {
        this.ctx.audio.tone(698, 0.12);
        if (next) this.ctx.announce(next);
      }
      return;
    }
    this.finishRound(result.outcome.correct, result.outcome);
  }

  private finishRound(correct: boolean, outcome: QuestionOutcome): void {
    this.ctx.learning.record(outcome);
    const reward = this.tally.add(outcome);
    const text = this.cs(correct ? 'correct' : 'revealed');
    this.panel.setFeedback(text, correct ? 'success' : 'gentle');
    if (reward.xp > 0) {
      this.panel.popReward(this.cs('reward', { xp: reward.xp }), this.ctx.disposer.signal);
    }
    if (correct) this.ctx.audio.correct();
    else this.ctx.audio.hint();
    this.hooks.onRoundDone(this.index);
    this.panel.setAnswered(true);
  }

  hint(): void {
    const flow = this.flow;
    if (!flow || flow.done) return;
    const text = flow.takeHint();
    this.panel.showHint(flow.hint.rung, text);
    this.picture?.hint?.(flow.hint.rung);
    this.panel.offerHint(false);
    // The last taught rung is shown: the button is spent until the next step.
    this.panel.hint.disabled = flow.hint.rung >= LAST_REASONING_RUNG;
    this.ctx.audio.hint();
    this.ctx.announce(text);
    this.hintWait.childIsBusy();
  }

  next(): void {
    const flow = this.flow;
    if (!flow?.done) return;
    this.index += 1;
    if (this.done) {
      this.card?.destroy();
      this.card = null;
      this.hooks.onLevelDone(this.tally.earned(), this.tally.stars());
    } else this.startRound();
  }

  /** The child is at work without answering yet: the hint waits before it offers itself. */
  stillBusy(): void {
    this.hintWait.childIsBusy();
  }

  update(dt: number): void {
    const flow = this.flow;
    if (!flow || flow.done) return;
    const isOver = this.hintWait.isOverAfter(dt, flow.hint);
    if (isOver && !this.panel.hint.classList.contains('offer')) this.panel.offerHint(true);
  }

  destroy(): void {
    this.card?.destroy();
    this.card = null;
  }
}
