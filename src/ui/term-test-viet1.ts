// The grade-1 Vietnamese term practice test, started from under the
// Vietnamese blocks: the shared term-test run with the Vietnamese slots,
// review opening the missed stage through the home page's callback (so
// this module never imports the home page back).
import { runStartSeeds } from '../learning/run-start-seed';
import { reviewStageOfViet, VIET1_TERM_TEST_SLOTS } from '../learning/term-test-viet1-slots';
import { VIET1_LEVEL } from '../learning/viet1-access';
import { vietStageReady } from '../viet1/viet1-readiness';
import { closeDialog } from './dialog';
import { unlockQuestionVoice } from './kit/question-voice';
import { connectedStore } from './progress-sync';
import { startTermTest } from './term-test-run';

/** Deterministic seed per (profile, attempts on the pooled skills), re-mixed
 * on a restart before any attempt was recorded, like a lesson start. */
function viet1TermTestSeed(profileId: string, totalAttempts: number): number {
  let hash = 0x811c9dc5;
  const text = `${profileId}:term-test-viet1:attempts:${totalAttempts}`;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return runStartSeeds.seedFor(
    `${profileId}:term-test-viet1:attempts:${totalAttempts}`,
    hash >>> 0,
  );
}

/**
 * Starts one grade-1 Vietnamese term test. Called inside the tap on the
 * button, so the speaker unlocks in that tap. While stage 12 or the
 * stage-17 story is not ready the test never starts, so it can never miss
 * its hard-rhyme or story questions.
 */
export function startViet1TermTest(enterStage: (stage: number) => void, onClose: () => void): void {
  if (!vietStageReady(12) || !vietStageReady(17)) return;
  const store = connectedStore();
  if (!store) return;
  unlockQuestionVoice();
  const snapshot = store.getSnapshot();
  const pooled = new Set(VIET1_TERM_TEST_SLOTS.flatMap((slot) => slot.pool));
  const totalAttempts = [...pooled].reduce(
    (sum, id) => sum + (snapshot.factStats[`sk:${id}`]?.attempts ?? 0),
    0,
  );
  const stageStars = (): readonly number[] =>
    connectedStore()?.getSnapshot().levelProgress[VIET1_LEVEL]?.stageStars ?? [];
  // The words already asked in this test: a slot accepts only its own
  // kinds, and no word is asked twice in one test. Only an accepted
  // question's word is remembered; the first slot clears the book, so
  // "another test" starts clean through the same fits.
  const askedWords = new Set<string>();
  startTermTest({
    slots: VIET1_TERM_TEST_SLOTS,
    seed: viet1TermTestSeed(snapshot.profile.id, totalAttempts),
    scope: `${snapshot.profile.id}:term-test-viet1`,
    kind: 'stage',
    resolveReview: (skillId) => reviewStageOfViet(skillId, stageStars()),
    fits: (item, index) => {
      if (index === 0) askedWords.clear();
      const slot = VIET1_TERM_TEST_SLOTS[index];
      const { word, asks } = item as { word?: string; asks?: readonly string[] };
      if (!slot || word === undefined || askedWords.has(word)) return false;
      if (!slot.kinds.includes(asks?.[0] ?? '')) return false;
      askedWords.add(word);
      return true;
    },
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
