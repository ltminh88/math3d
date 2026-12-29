// Lesson mode runs (phase 06): one lesson's 10 items through the shared practice run loop.
// A run introduces untaught skills (unlike daily) and pays +5 coins per correct answer
// (R285/R286: tiered — 2 on a second try, none from the third), no streak, no finish
// bonus. The finish screen shows the lesson's stars before/after,
// and a way back to the picker or straight into a replay.
import { getLanguage } from '../i18n/i18n';
import type { FactKey } from '../learning/fact-key';
import { lessonByNumber, skillsOfLesson } from '../learning/kntt-lesson-index';
import { lastRunItems } from '../learning/last-run-items';
import { planLessonRun } from '../learning/lesson-planner';
import { lessonStars } from '../learning/lesson-progress';
import { lessonPlayKey } from '../learning/replay-pay';
import { type RunStartSeeds, runStartSeeds } from '../learning/run-start-seed';
import { mulberry32 } from '../learning/seeded-rng';
import { isLevelRunning } from '../levels/shared/level-gates';
import type { GameStore } from '../store/game-store-api';
import { openDialog } from './dialog';
import { gameState, getWorld } from './game-state';
import { byId } from './icons';
import { openLessonPicker as showLessonPicker } from './lesson-picker';
import { tl } from './lesson-practice-strings';
import { installLessonTestHook } from './lesson-test-hook';
import {
  destroyPracticeRun,
  isKeyRenderable,
  type PracticeRunEarnings,
  startPracticeRun,
} from './practice-run';
import { connectedStore } from './progress-sync';
import { trp } from './replay-pay-strings';
import { startGrade3TermTest } from './term-test-grade3';
import { showToast } from './toast-and-persist';

/** Deterministic run seed per (lesson, profile, total attempts on the lesson's
 * skills): a replay re-plans once the previous round's attempts are recorded,
 * so "Luyện lại bài này" never deals the same 10 items back-to-back. */
export function lessonSeed(lessonN: number, profileId: string, totalAttempts: number): number {
  let h = 0x811c9dc5;
  const s = `${profileId}:lesson:${lessonN}:attempts:${totalAttempts}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** The seed of one lesson start: `lessonSeed`, re-mixed when the lesson is started again
 * before any attempt was recorded. */
export function lessonStartSeed(
  lessonN: number,
  profileId: string,
  totalAttempts: number,
  seeds: RunStartSeeds = runStartSeeds,
): number {
  return seeds.seedFor(
    `${profileId}:lesson:${lessonN}:attempts:${totalAttempts}`,
    lessonSeed(lessonN, profileId, totalAttempts),
  );
}

/** The picker with the term-test card on top; a picked lesson starts its
 * run, the card starts a test, and a review button opens its lesson. */
const showPicker = (): void =>
  showLessonPicker(startLessonRun, () => startGrade3TermTest(startLessonRun));

/** Opens the picker; a picked lesson starts its run. */
export function openLessonPicker(): void {
  showPicker();
}

export function startLessonRun(lessonN: number): void {
  const world = getWorld();
  // A level owns the screen (the lesson run is a world dialog, never a level).
  if (!world.active || isLevelRunning()) return;
  gameState.audio.unlock();
  const store = connectedStore();
  if (!store) {
    showToast('Trình duyệt chưa cho phép lưu. Tiến trình chỉ được giữ trong lần chơi này.');
    return;
  }
  const snapshot = store.getSnapshot();
  const stats = snapshot.factStats;
  const renderable = (key: FactKey): boolean => isKeyRenderable(key, stats[key]?.box ?? 1);
  // The seed mixes in the total attempts on this lesson's skills, so a replay
  // after a round plans different items instead of the same 6 questions.
  const totalAttempts = skillsOfLesson(lessonN).reduce(
    (sum, key) => sum + (stats[key]?.attempts ?? 0),
    0,
  );
  const seed = lessonStartSeed(lessonN, snapshot.profile.id, totalAttempts);
  const keys = planLessonRun(lessonN, stats, mulberry32(seed), { renderable });
  if (keys.length === 0) {
    // Nothing playable (yet): back to the picker, where the lesson shows "Sắp có".
    showPicker();
    return;
  }
  const starsBefore = lessonStars(lessonN, stats);
  const lesson = lessonByNumber(lessonN);
  const title = lesson ? (getLanguage() === 'en' ? lesson.titleEn : lesson.titleVi) : '';
  startPracticeRun({
    store,
    keys,
    seed,
    kind: 'lesson',
    playKey: lessonPlayKey(lessonN),
    // The grouped number in the lesson name ("phạm vi 1 000") stays whole
    // in the dialog title on narrow phones.
    titleFor: (index, total) =>
      tl('runTitle', { n: lessonN, title, i: index + 1, total }).replace(
        /(\d) (?=\d{3}(?!\d))/g,
        '$1&nbsp;',
      ),
    lastRun: lastRunItems.begin(`${snapshot.profile.id}:lesson:${lessonN}`),
    onFinish: (earned) => finishLessonRun(store, lessonN, starsBefore, earned),
    testHook: {
      install: installLessonTestHook,
      remove: () => {
        delete window.__lesson;
      },
    },
  });
}

function finishLessonRun(
  store: GameStore,
  lessonN: number,
  starsBefore: number,
  earned: PracticeRunEarnings,
): void {
  // Nothing is written here — the answers and coins were committed with the batch —
  // so a run closed after its last answer needs no screen and no extra record.
  if (earned.closed) return;
  const starsAfter = lessonStars(lessonN, store.getSnapshot().factStats);
  const stars = (n: number): string => '★'.repeat(n) + '☆'.repeat(3 - n);
  // R285/R286: the screen shows the coins actually earned (tiered), never
  // correctCount × 5.
  const coins = earned.coins;
  openDialog(
    tl('finishTitle', { n: lessonN }),
    `<p class="dialog-copy">${tl('finishStars', { before: stars(starsBefore), after: stars(starsAfter) })}</p>${coins > 0 ? `<p class="dialog-copy">${tl('finishCoins', { coins })}</p>` : ''}${earned.replayTier === 'half' ? `<p class="dialog-copy">${trp('note')}</p>` : earned.replayTier === 'none' ? `<p class="dialog-copy">${trp('noCoinsNote')}</p>` : ''}<p class="dialog-copy">${tl('firstTryLine', { n: earned.firstTry, total: earned.total })}</p><div class="lesson-finish-buttons"><button type="button" class="secondary" id="lesson-replay">${tl('replay')}</button><button type="button" class="primary" id="lesson-back">${tl('backToPicker')}</button></div>`,
    'lesson',
  );
  byId('lesson-back').onclick = () => {
    destroyPracticeRun();
    showPicker();
  };
  byId('lesson-replay').onclick = () => {
    destroyPracticeRun();
    startLessonRun(lessonN);
  };
  gameState.audio.celebrate();
}
