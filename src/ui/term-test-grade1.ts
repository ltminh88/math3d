// The grade-1 term practice test, started from under the maths blocks: the
// shared term-test run with the grade-1 slots, review opening the missed
// skill's own stage through the home page's callback (so this module never
// imports the home page back).
import { grade1StageReady } from '../grade1/grade1-readiness';
import { GRADE1_MATHS_LEVEL } from '../learning/grade1-maths-access';
import { runStartSeeds } from '../learning/run-start-seed';
import { GRADE1_TERM_TEST_SLOTS, reviewStageOf } from '../learning/term-test-grade1-slots';
import { closeDialog } from './dialog';
import { unlockQuestionVoice } from './kit/question-voice';
import { connectedStore } from './progress-sync';
import { startTermTest } from './term-test-run';

/** Deterministic seed per (profile, attempts on the pooled skills), re-mixed
 * on a restart before any attempt was recorded, like a lesson start. */
function grade1TermTestSeed(profileId: string, totalAttempts: number): number {
  let hash = 0x811c9dc5;
  const text = `${profileId}:term-test-grade1:attempts:${totalAttempts}`;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return runStartSeeds.seedFor(
    `${profileId}:term-test-grade1:attempts:${totalAttempts}`,
    hash >>> 0,
  );
}

/**
 * Starts one grade-1 term test. Called inside the tap on the button, so the
 * speaker unlocks in that tap. While the shapes block is not ready the test
 * never starts, so it can never miss its shapes and places questions.
 */
export function startGrade1TermTest(
  enterStage: (stage: number) => void,
  onClose: () => void,
): void {
  if (!grade1StageReady(25)) return;
  const store = connectedStore();
  if (!store) return;
  unlockQuestionVoice();
  const snapshot = store.getSnapshot();
  const pooled = new Set(GRADE1_TERM_TEST_SLOTS.flatMap((slot) => slot.pool));
  const totalAttempts = [...pooled].reduce(
    (sum, id) => sum + (snapshot.factStats[`sk:${id}`]?.attempts ?? 0),
    0,
  );
  const stageStars = (): readonly number[] =>
    connectedStore()?.getSnapshot().levelProgress[GRADE1_MATHS_LEVEL]?.stageStars ?? [];
  startTermTest({
    slots: GRADE1_TERM_TEST_SLOTS,
    seed: grade1TermTestSeed(snapshot.profile.id, totalAttempts),
    scope: `${snapshot.profile.id}:term-test-grade1`,
    kind: 'stage',
    resolveReview: (skillId) => reviewStageOf(skillId, stageStars()),
    // The first question is never a rare one (an empty ten-frame, answer 0):
    // a child may think the picture has not loaded. Later questions may be.
    fits: (item, index) => index !== 0 || !item.rare,
    // Close the result box first, or it stays over the stage; the run is
    // already destroyed by then, so this closing never reaches onClose and
    // the home page is not shown over the stage.
    onReview: (stage) => {
      closeDialog();
      enterStage(stage);
    },
    onClose,
  });
}
