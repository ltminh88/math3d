// The table-fact branch of the practice run (split out of practice-run.ts like
// the skill and English branches): one × / : fact in the quiz dialog's
// 3-choice rendering, its question built from the run's rng. Its form steers
// off the scope's previous run and this run, and the
// shown form is pushed onto the run's shown set and recorded as this run's.
import type { FactKey } from '../learning/fact-key';
import { buildDailyQuestion } from '../quiz/daily-question';
import { tableQuestionFingerprint } from '../quiz/table-question-forms';
import { type DailyQuizCallbacks, mountQuizItem, quizItemHtml } from './daily-quiz-item';
import { openDialog } from './dialog';
import type { PracticeRunState } from './practice-run-types';
import { runItemNote } from './practice-run-types';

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
  const stat = run.store.getSnapshot().factStats[key];
  const avoid = [...run.lastRun.previous, ...run.shown];
  const question = buildDailyQuestion(key, stat, run.rng, avoid);
  const fp = tableQuestionFingerprint(question);
  if (fp !== undefined) {
    run.shown.push(fp);
    run.lastRun.record(fp);
  }
  if (!openDialog(title, quizItemHtml(question, runItemNote(run)), run.kind)) return;
  const missed = mountQuizItem(question, isLast, cb);
  run.current = { destroy: () => {}, missed };
}
