// The table-fact branch of the practice run (split out of practice-run.ts like
// the skill and English branches): one × / : fact in the quiz dialog's
// 3-choice rendering, its question built from the run's rng.
import type { FactKey } from '../learning/fact-key';
import { buildDailyQuestion } from '../quiz/daily-question';
import { type DailyQuizCallbacks, mountQuizItem, quizItemHtml } from './daily-quiz-item';
import { openDialog } from './dialog';
import type { PracticeRunState } from './practice-run-types';

/** Shows one table fact and wires its answers. `getRun` reads the live run. */
export function renderQuizItemStep(
  key: FactKey,
  title: string,
  isLast: boolean,
  getRun: () => PracticeRunState | null,
  cb: DailyQuizCallbacks,
): void {
  const run = getRun();
  if (!run) return;
  const question = buildDailyQuestion(key, run.store.getSnapshot().factStats[key], run.rng);
  openDialog(title, quizItemHtml(question, run.alreadyCounted), run.kind);
  const missed = mountQuizItem(question, isLast, cb);
  run.current = { destroy: () => {}, missed };
}
