// Pure run logic of the valley: each round is a geometry item, an optional hands-on action on the
// board (tap the midpoint stone, the centre O, a corner for the ê-ke, lift the block) and then the
// item's steps on the step card. No timer, no lives: the action and every step each have three
// tries; the third miss shows that answer and the round goes on (recorded as not correct). One
// hint ladder for the whole round (the rung carries from the action to the steps).

import type { GeoItem } from '../../geometry/geo-scene-types';
import { valleyItemForSkill } from '../../geometry/geometry-item-for-skill';
import { type FactKey, skillKey } from '../../learning/fact-key';
import { drawFresh } from '../../learning/fresh-draw';
import type { HintState } from '../../learning/hint-ladder';
import { type LastRun, NO_LAST_RUN } from '../../learning/last-run-items';
import type { FactStat } from '../../learning/learning-types';
import type { Rng } from '../../learning/seeded-rng';
import type { QuestionOutcome } from '../../learning/session-recorder';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { drawAroundPreviousRun } from '../../practice/run-item-draw';
import type { StepAnswer } from '../../reasoning/reasoning-step-answers';
import { StepMissBudget } from '../shared/step-miss-budget';
import { layoutFigure } from './valley-figure-layout';
import type { FigureLayout } from './valley-layout-types';
import { VALLEY_KIND, type ValleyKind, type ValleyRoundSpec } from './valley-round-plan';

/** Rungs the valley teaches: encourage, definition, visual aid. */
export const VALLEY_HINT_RUNGS = 3;

export interface ValleyRound {
  readonly kind: ValleyKind;
  readonly item: GeoItem;
  readonly layout: FigureLayout;
}

/**
 * The stage's rounds from its skill list, each item drawn around the stage's
 * previous run (and the skill's `seen` list): a round never repeats the run
 * before it. With no previous run it is exactly the draw the valley always made.
 */
export function buildValleyRounds(
  specs: readonly ValleyRoundSpec[],
  rng: Rng,
  stats: Readonly<Record<FactKey, FactStat | undefined>> = {},
  previous: readonly number[] = [],
): ValleyRound[] {
  return specs.map(({ skillId, tier }) => {
    const key = skillKey(skillId);
    const item = drawAroundPreviousRun(
      (avoid, maxTries) =>
        drawFresh(() => valleyItemForSkill(skillId, rng, tier), itemFingerprint, avoid, maxTries),
      itemFingerprint,
      stats[key]?.seen ?? [],
      previous,
      [],
    );
    return { kind: VALLEY_KIND[skillId] as ValleyKind, item, layout: layoutFigure(item) };
  });
}

export type ValleyPhase = 'action' | 'steps' | 'complete';
export type Verdict = 'correct' | 'wrong' | 'revealed' | 'ignored';

export class ValleyRoundFlow {
  index = 0;
  phase: ValleyPhase = 'steps';
  private readonly budget = new StepMissBudget(true);
  private readonly lastRun: LastRun;
  private wrongAnswers: number[] = [];
  private startedAt: number;

  constructor(
    readonly rounds: readonly ValleyRound[],
    private readonly now: () => number,
    lastRun: LastRun = NO_LAST_RUN,
  ) {
    this.lastRun = lastRun;
    this.startedAt = now();
    this.phase = this.firstPhase();
    this.recordShown();
  }

  /** The live step's (or action's) hint ladder: its misses, the round's rung. */
  get hint(): HintState {
    return this.budget.hint;
  }

  get round(): ValleyRound | undefined {
    return this.rounds[this.index];
  }

  get done(): boolean {
    return this.index >= this.rounds.length;
  }

  /** A tap on a board target during the action; `right` finishes the action. */
  tap(targetId: string): 'right' | 'wrong' | 'revealed' | 'ignored' {
    const target = this.round?.layout.targets.find((t) => t.id === targetId);
    if (this.phase !== 'action' || !target) return 'ignored';
    if (!target.right && !this.budget.miss()) return 'wrong';
    this.phase = 'steps';
    this.budget.nextStep();
    return target.right ? 'right' : 'revealed';
  }

  /**
   * One try on the step card (the card checks it; numbers are kept for the error bank). A right
   * answer or a third miss ends the step: the next one starts with three fresh tries.
   */
  answer(correct: boolean, value: StepAnswer): Verdict {
    if (this.phase !== 'steps') return 'ignored';
    if (!correct) {
      if (typeof value === 'number') this.wrongAnswers.push(value);
      if (!this.budget.miss()) return 'wrong';
    }
    this.budget.nextStep();
    return correct ? 'correct' : 'revealed';
  }

  /** The card's last step is answered (or shown): the round ends with its outcome. */
  completeSteps(): QuestionOutcome {
    const round = this.round as ValleyRound;
    this.phase = 'complete';
    const result = this.budget.result();
    return {
      factKey: skillKey(round.item.skillId),
      ms: this.now() - this.startedAt,
      correct: result.correct,
      firstTry: result.firstTry,
      usedHint: result.usedHint,
      wrongAnswers: [...this.wrongAnswers],
      // R289: the tier reads every wrong answer — `wrongAnswers` only holds numbers.
      missCount: result.misses,
    };
  }

  takeHint(): number {
    if (this.phase === 'complete') return this.hint.rung;
    return this.budget.takeHint(VALLEY_HINT_RUNGS);
  }

  next(): void {
    if (this.phase !== 'complete') return;
    this.index += 1;
    this.budget.reset();
    this.wrongAnswers = [];
    this.startedAt = this.now();
    this.phase = this.firstPhase();
    this.recordShown();
  }

  /** The round now showing goes into the stage's last-run list. */
  private recordShown(): void {
    const round = this.round;
    if (round) this.lastRun.record(itemFingerprint(round.item));
  }

  private firstPhase(): ValleyPhase {
    return this.round?.layout.action ? 'action' : 'steps';
  }
}
