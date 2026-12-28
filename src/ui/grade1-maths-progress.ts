// The parent's grade-1 maths progress: a button in the settings of the child who has maths
// to play (the same gate as the question voice), opening a dialog of its own — the sticker
// book lives in the other child's world, and its tabs are that child's topics.
import './grade1-maths-progress.css';
import { anyGrade1StageReady, grade1StageReady } from '../grade1/grade1-readiness';
import { GRADE1_STAGES } from '../grade1/grade1-stages';
import { grade1BlockName } from '../grade1/grade1-words';
import { GRADE1_MATHS_LEVEL, grade1MathsAllowed } from '../learning/grade1-maths-access';
import {
  type Grade1MathsProgressRow,
  grade1MathsProgress,
} from '../learning/grade1-maths-progress';
import { activeLearner } from './active-learner';
import { openDialog } from './dialog';
import { tg } from './grade1-maths-progress-strings';
import { byId, icon } from './icons';
import { connectedStore } from './progress-sync';

const isShown = (): boolean => grade1MathsAllowed(activeLearner()) && anyGrade1StageReady();

/** One block: its name, the stages passed, and the last questions when they were recorded. */
function rowHtml(row: Grade1MathsProgressRow): string {
  const recent = row.recent
    ? `<p class="g1-progress-row__line">${tg('recent', { tried: row.recent.tried, correct: row.recent.correct })}</p>`
    : '';
  return `<article class="g1-progress-row" data-block="${row.block}"><h3 class="g1-progress-row__title">${grade1BlockName(row.block)}</h3><p class="g1-progress-row__line">${tg('passed', { passed: row.passed, stages: row.stages })}</p>${recent}</article>`;
}

/** The dialog content: a row per block met, or the line for a child who has played none. */
export function grade1MathsProgressHtml(rows: readonly Grade1MathsProgressRow[]): string {
  if (rows.length === 0) return `<p class="g1-progress-empty">${tg('empty')}</p>`;
  return `<div class="g1-progress-rows">${rows.map(rowHtml).join('')}</div>`;
}

function openGrade1MathsProgress(): void {
  const snapshot = connectedStore()?.getSnapshot();
  const rows = grade1MathsProgress({
    stageStars: snapshot?.levelProgress[GRADE1_MATHS_LEVEL]?.stageStars ?? [],
    factStats: snapshot?.factStats ?? {},
    readyStages: GRADE1_STAGES.map(({ stage }) => stage).filter((stage) => grade1StageReady(stage)),
  });
  openDialog(tg('title'), grade1MathsProgressHtml(rows), 'grade1-progress');
}

/** Empty for every child without grade-1 maths. */
export function grade1MathsProgressButtonHtml(): string {
  if (!isShown()) return '';
  return `<button id="grade1-maths-progress" class="secondary wide">${icon('star')} ${tg('button')}</button>`;
}

export function wireGrade1MathsProgress(): void {
  if (!isShown()) return;
  byId('grade1-maths-progress').onclick = openGrade1MathsProgress;
}
