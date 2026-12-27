// What a level that plays its rounds with the castle's controller hears from it.
import type { ReasoningRoundPlan } from '../shared/reasoning-round-slot';

export interface NumberfortRoundHooks {
  /** Round `i` (0-based) is finished: reset the zoom for the next round. */
  onRoundDone(i: number): void;
  onLevelDone(earned: { xp: number; coins: number }, stars: number): void;
  /** A question is on the panel. */
  onRoundShown?(card: HTMLElement, plan: ReasoningRoundPlan): void;
  /** What is told of the step that comes up next (0-based), for children who cannot read it. */
  nextStepAloud?(stepIndex: number): string;
}
