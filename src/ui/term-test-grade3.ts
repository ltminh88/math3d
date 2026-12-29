// The grade-3 term practice test's entry: the card on the lesson picker
// starts one test over lessons 1-44, and a review button opens the lesson of
// the skill really missed. The picker passes the lesson opener in, so this
// module never imports the lesson run (the picker avoids that cycle too).

import { runStartSeeds } from '../learning/run-start-seed';
import { GRADE3_TERM_TEST_SLOTS, reviewLessonOf } from '../learning/term-test-grade3-slots';
import { isLevelRunning } from '../levels/shared/level-gates';
import { gameState, getWorld } from './game-state';
import { connectedStore } from './progress-sync';
import { startTermTest } from './term-test-run';
import { showToast } from './toast-and-persist';

/** Deterministic base seed per scope; each start re-mixes it so a new test
 * never deals the same ten skills back-to-back. */
export function grade3TermTestSeed(scope: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < scope.length; i++) {
    h ^= scope.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Starts one grade-3 test; `openLesson` runs a review button's lesson. */
export function startGrade3TermTest(openLesson: (lessonN: number) => void): void {
  const world = getWorld();
  // A level owns the screen (the test is a world dialog, never a level).
  if (!world.active || isLevelRunning()) return;
  gameState.audio.unlock();
  const store = connectedStore();
  if (!store) {
    showToast('Trình duyệt chưa cho phép lưu. Tiến trình chỉ được giữ trong lần chơi này.');
    return;
  }
  const scope = `${store.getSnapshot().profile.id}:term-test-grade3`;
  startTermTest({
    slots: GRADE3_TERM_TEST_SLOTS,
    seed: runStartSeeds.seedFor(scope, grade3TermTestSeed(scope)),
    scope,
    kind: 'lesson',
    resolveReview: reviewLessonOf,
    onReview: openLesson,
    onClose: () => {},
  });
}
