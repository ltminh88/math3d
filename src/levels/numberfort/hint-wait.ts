// When the hint offers itself: after ten quiet seconds. A Vietnamese question is read first, and its
// quiet begins only when a beginner can have read it; a maths question has no time to read. The
// hint button itself can be pressed at any moment.

import { type HintState, shouldOfferHint } from '../../learning/hint-ladder';
import { vietStepReadingMs } from '../../learning/viet1-reading-time';
import type { ReasoningItem } from '../../reasoning/reasoning-types';

export class HintWait {
  /** Below zero as long as there may be something left to read. */
  private quietMs = 0;

  /** A step has opened, and nothing of it is read yet. */
  stepOpens(item: ReasoningItem, stepIndex: number): void {
    this.quietMs = -vietStepReadingMs(item, stepIndex);
  }

  /** The child did something: the quiet begins anew, what is left to read stays. */
  childIsBusy(): void {
    this.quietMs = Math.min(this.quietMs, 0);
  }

  /** Time goes by. Is the hint to be offered now? */
  isOverAfter(seconds: number, hint: HintState): boolean {
    this.quietMs += seconds * 1000;
    return shouldOfferHint(hint, this.quietMs);
  }
}
