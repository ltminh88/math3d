// Round flow of the workshop (pure): which round and step is live, misses and hint rungs per step,
// the reveal after three misses, and the outcome recorded under the skill's `sk:` key. The step
// card checks each answer; the controller reports it here with
// `answer(correct, wrongValue?, bug?)` — `wrongValue` only when the answer is a number.
import { type LastRun, NO_LAST_RUN } from '../../learning/last-run-items';
import type { QuestionOutcome } from '../../learning/session-recorder';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { playableSteps } from '../../reasoning/reasoning-step-answers';
import type { Misconception } from '../../reasoning/reasoning-types';
import type { WorkshopRound } from './workshop-round-plan';

/** Misses on one step before its answer is shown. */
export const MAX_MISSES = 3;
/** Hint rungs: encourage, the rule in words, a partial step. */
export const HINT_RUNGS = 3;

export type TryResult = 'correct' | 'wrong' | 'reveal';

export class WorkshopRoundFlow {
  index = 0;
  stepIndex = 0;
  misses = 0;
  hintRung = 0;
  private wrongs: number[] = [];
  private usedHint = false;
  private revealed = false;
  /** Wrong answers across the whole round, every type (R289) — `misses`
   * resets per step, so the tier needs its own total. */
  private totalMisses = 0;
  /** Any miss on this round (R97): `firstTry` must stay false after a wrong
   * choice/order/match pick even though it records no number in `wrongs`. */
  private missed = false;
  /** The question's bugs, in the order first picked (boost Phase 0, R79):
   * a wrong pick that stands for a bug fills only the bug bank — it adds
   * no attempt and moves no box. */
  private readonly questionBugs = new Set<Misconception>();
  private readonly lastRun: LastRun;
  private startedAt: number;

  constructor(
    readonly rounds: readonly WorkshopRound[],
    private readonly now: () => number,
    lastRun: LastRun = NO_LAST_RUN,
  ) {
    this.lastRun = lastRun;
    this.startedAt = now();
    this.recordShown();
  }

  get round(): WorkshopRound | null {
    return this.rounds[this.index] ?? null;
  }

  get done(): boolean {
    return this.index >= this.rounds.length;
  }

  get stepCount(): number {
    return this.round ? playableSteps(this.round.item).length : 0;
  }

  get roundComplete(): boolean {
    return !this.done && this.stepIndex >= this.stepCount;
  }

  get hintOffered(): boolean {
    return this.misses > 0 && !this.roundComplete;
  }

  /** One try on the live step. A wrong NUMBER try counts `wrongValue` (0..);
   * a wrong choice/order/match pick carries no number — it only adds its bug
   * when it stands for one (R97, R79: only numbers reach `wrongAnswers`, so
   * the recorder makes exactly one wrong attempt for a failed question). */
  answer(correct: boolean, wrongValue?: number, bug?: Misconception): TryResult {
    if (this.done || this.roundComplete) return 'correct';
    if (correct) {
      this.nextStep();
      return 'correct';
    }
    if (bug !== undefined) this.questionBugs.add(bug);
    if (wrongValue !== undefined) this.wrongs.push(wrongValue);
    this.missed = true;
    this.misses += 1;
    this.totalMisses += 1;
    if (this.misses < MAX_MISSES) return 'wrong';
    this.revealed = true;
    this.nextStep();
    return 'reveal';
  }

  /** The next hint rung of the live step (stays on the last one). */
  takeHint(): number {
    this.usedHint = true;
    this.hintRung = Math.min(this.hintRung + 1, HINT_RUNGS);
    return this.hintRung;
  }

  finishRound(): QuestionOutcome {
    return {
      factKey: this.round?.factKey ?? '',
      ms: Math.max(0, this.now() - this.startedAt),
      correct: !this.revealed,
      firstTry: !this.missed,
      usedHint: this.usedHint,
      wrongAnswers: [...this.wrongs],
      bugs: [...this.questionBugs],
      // R289: the tier reads every wrong answer — `wrongs` only holds numbers.
      missCount: this.totalMisses,
    };
  }

  next(): void {
    this.index += 1;
    this.stepIndex = 0;
    this.misses = 0;
    this.hintRung = 0;
    this.wrongs = [];
    this.missed = false;
    this.questionBugs.clear();
    this.usedHint = false;
    this.revealed = false;
    this.totalMisses = 0;
    this.startedAt = this.now();
    this.recordShown();
  }

  /** The round now showing goes into the stage's last-run list. */
  private recordShown(): void {
    const round = this.round;
    if (round) this.lastRun.record(itemFingerprint(round.item));
  }

  private nextStep(): void {
    this.stepIndex += 1;
    this.misses = 0;
    this.hintRung = 0;
  }
}
