// Miss budget of a multi-step round (pure): every step has its own three tries, as in the
// workshop (author decision 2026-11-02). The third miss on a step shows that step's answer and the
// next step starts again from zero misses; the round is still recorded once, not correct as soon
// as any step was shown. Hints taken on any step count for the round.
import {
  createHintState,
  type HintRung,
  type HintState,
  recordWrong,
  takeHint,
} from '../../learning/hint-ladder';

export interface RoundResult {
  correct: boolean;
  firstTry: boolean;
  usedHint: boolean;
  /** Total wrong answers across all steps of the round, every type
   * (numbers, choice picks, match/order lists — R289): the reward tier
   * reads this, never `wrongAnswers` (which only holds numbers). */
  misses: number;
}

export class StepMissBudget {
  /** The live step's ladder: its misses, its reveal, its hints. */
  hint: HintState = createHintState();
  private taught: HintRung = 0;
  private missed = false;
  private revealed = false;
  private hinted = false;
  /** Wrong answers across the whole round (never reset by nextStep). */
  private totalMisses = 0;
  /**
   * R246 (3): a demo-assisted finish (the trace pad's demo/tap path shows
   * the way) counts as a hint even though no shell hint was taken and no
   * answer was ever wrong. Survives nextStep like `hinted`: it is a
   * property of the round, not of one step.
   */
  private assisted = false;

  /** `keepRung`: the hint rung carries over to the next step (one ladder for the whole round). */
  constructor(private readonly keepRung = false) {}

  /** A miss on the live step; true when it was the step's third, or `maxAttempts`-th (show its answer, move on). */
  miss(maxAttempts?: number): boolean {
    this.totalMisses += 1;
    this.hint = recordWrong(this.hint, maxAttempts);
    return this.hint.revealed;
  }

  /** The widget finished a step with a demo's help (trace pad, R246 (3)). */
  noteAssisted(): void {
    this.assisted = true;
  }

  /** The next rung of the live step, never past `lastRung`. */
  takeHint(lastRung: number): HintRung {
    if (this.hint.rung < lastRung) {
      this.hint = takeHint(this.hint);
      this.taught = this.hint.rung;
    }
    return this.hint.rung;
  }

  /** The live step is answered or shown: the next one starts with a fresh budget. */
  nextStep(): void {
    this.fold();
    this.hint = createHintState();
    if (this.keepRung) this.hint.rung = this.taught;
    else this.taught = 0;
  }

  /** The round's result over all its steps (the round reached its end). */
  result(): RoundResult {
    this.fold();
    return {
      correct: !this.revealed,
      firstTry: !this.missed && !this.assisted,
      usedHint: this.hinted || this.revealed || this.assisted,
      misses: this.totalMisses,
    };
  }

  /** A new round. */
  reset(): void {
    this.hint = createHintState();
    this.taught = 0;
    this.missed = false;
    this.revealed = false;
    this.hinted = false;
    this.assisted = false;
    this.totalMisses = 0;
  }

  private fold(): void {
    this.missed ||= this.hint.wrongAttempts > 0;
    this.revealed ||= this.hint.revealed;
    this.hinted ||= this.hint.hintsTaken > 0;
  }
}
