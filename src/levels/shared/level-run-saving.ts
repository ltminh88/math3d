// What a level run leaves in the store, and when. From its first answer on the device holds what
// the run would write (src/ui/run-in-hand.ts); the store gets it when the child leaves. A run whose
// rounds are all played counts as completed from its celebration on, whichever button the child
// leaves by and also when the device closes the page.
import type { ReplayPayTier } from '../../learning/replay-pay';
import type { QuestionOutcome, SessionRecorder } from '../../learning/session-recorder';
import { refreshHud } from '../../ui/hud';
import { commitLevelRun } from '../../ui/progress-sync';
import { trp } from '../../ui/replay-pay-strings';
import { keepRunInHand } from '../../ui/run-in-hand';
import { showToast } from '../../ui/toast-and-persist';
import { tl } from './level-host-strings';
import { firstCompletionBonus, levelRunToCommit } from './level-run-result';
import type { LevelResult } from './level-types';

export interface LevelRunSaving {
  /** One finished question. */
  record(outcome: QuestionOutcome): void;
  /** Every round is played. */
  finished(): void;
  /** Commits the run in the background; a completed run thanks the child with its rewards. */
  commit(result: LevelResult, replayTier: ReplayPayTier): void;
}

export function saveLevelRun(recorder: SessionRecorder, levelId: string): LevelRunSaving {
  let completed = false;
  const keep = (): void => {
    const run = levelRunToCommit(recorder, { completed });
    if (run) keepRunInHand(run);
  };
  return {
    record(outcome) {
      recorder.recordQuestion(outcome);
      keep();
    },
    finished() {
      completed = true;
      keep();
    },
    commit(result, replayTier) {
      const run = levelRunToCommit(recorder, { completed: completed || result.completed });
      if (!run) return;
      void commitLevelRun(run, firstCompletionBonus(levelId, run)).then((committed) => {
        refreshHud();
        if (committed && levelId in committed.levels) {
          const done =
            committed.coins > 0
              ? tl('levelDone', { xp: committed.xp, coins: committed.coins })
              : trp('levelDoneNoCoins', { xp: committed.xp });
          const note =
            replayTier === 'half' ? trp('note') : replayTier === 'none' ? trp('noCoinsNote') : '';
          showToast(note ? `${done} ${note}` : done);
        }
      });
    },
  };
}
