// One block of a subject in the parent's progress: its name, the stages passed, and the
// last questions when they were recorded. Shared by every subject that shows blocks.
import type { Grade1MathsProgressRow } from '../learning/grade1-maths-progress';
import { tg } from './grade1-maths-progress-strings';

export function progressBlockRowHtml(
  row: Grade1MathsProgressRow,
  name: string,
  subject?: string,
): string {
  const recent = row.recent
    ? `<p class="g1-progress-row__line">${tg('recent', { tried: row.recent.tried, correct: row.recent.correct })}</p>`
    : '';
  const ofSubject = subject ? ` data-subject="${subject}"` : '';
  return `<article class="g1-progress-row"${ofSubject} data-block="${row.block}"><h3 class="g1-progress-row__title">${name}</h3><p class="g1-progress-row__line">${tg('passed', { passed: row.passed, stages: row.stages })}</p>${recent}</article>`;
}
