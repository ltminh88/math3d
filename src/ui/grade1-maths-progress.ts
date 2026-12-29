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
import { VIET1_LEVEL, viet1Allowed } from '../learning/viet1-access';
import { type Viet1ProgressRow, viet1Progress } from '../learning/viet1-progress';
import { anyVietStageReady, vietStageReady } from '../viet1/viet1-readiness';
import { activeLearner } from './active-learner';
import { openDialog } from './dialog';
import { tg } from './grade1-maths-progress-strings';
import { byId, icon } from './icons';
import { connectedStore } from './progress-sync';

const isShown = (): boolean => grade1MathsAllowed(activeLearner()) && anyGrade1StageReady();

const VIET_BLOCK_KEYS = [
  'vietBlock1',
  'vietBlock2',
  'vietBlock3',
  'vietBlock4',
  'vietBlock5',
  'vietBlock6',
] as const;

/** One block: its name, the stages passed, and the last questions when they were recorded. */
function rowHtml(row: Grade1MathsProgressRow, name: string, subject?: string): string {
  const recent = row.recent
    ? `<p class="g1-progress-row__line">${tg('recent', { tried: row.recent.tried, correct: row.recent.correct })}</p>`
    : '';
  const ofSubject = subject ? ` data-subject="${subject}"` : '';
  return `<article class="g1-progress-row"${ofSubject} data-block="${row.block}"><h3 class="g1-progress-row__title">${name}</h3><p class="g1-progress-row__line">${tg('passed', { passed: row.passed, stages: row.stages })}</p>${recent}</article>`;
}

/** One subject of the dialog: its heading, a row per block met, or its empty line. */
function sectionHtml(heading: string, rowsHtml: string, empty: string, hasRows: boolean): string {
  const body = hasRows
    ? `<div class="g1-progress-rows">${rowsHtml}</div>`
    : `<p class="g1-progress-empty">${empty}</p>`;
  return `<section class="g1-progress-section"><h2 class="g1-progress-section__title">${heading}</h2>${body}</section>`;
}

/**
 * The dialog content. With Vietnamese rows handed over, both subjects stand in it, each
 * under its heading, a row per block met or the line for a child who has played none of
 * that subject. Without them — Vietnamese still closed — it is the maths dialog as it
 * always was, character for character: no Vietnamese part, no subject headings.
 */
export function grade1MathsProgressHtml(
  rows: readonly Grade1MathsProgressRow[],
  vietRows: readonly Viet1ProgressRow[] | null = null,
): string {
  if (vietRows === null) {
    if (rows.length === 0) return `<p class="g1-progress-empty">${tg('empty')}</p>`;
    return `<div class="g1-progress-rows">${rows.map((row) => rowHtml(row, grade1BlockName(row.block))).join('')}</div>`;
  }
  const maths = sectionHtml(
    tg('mathsSection'),
    rows.map((row) => rowHtml(row, grade1BlockName(row.block), 'maths')).join(''),
    tg('empty'),
    rows.length > 0,
  );
  const viet = sectionHtml(
    tg('vietSection'),
    vietRows
      .map((row) => rowHtml(row, tg(VIET_BLOCK_KEYS[row.block - 1] ?? 'vietBlock1'), 'viet1'))
      .join(''),
    tg('vietEmpty'),
    vietRows.length > 0,
  );
  return maths + viet;
}

function openGrade1MathsProgress(): void {
  const snapshot = connectedStore()?.getSnapshot();
  const rows = grade1MathsProgress({
    stageStars: snapshot?.levelProgress[GRADE1_MATHS_LEVEL]?.stageStars ?? [],
    factStats: snapshot?.factStats ?? {},
    readyStages: GRADE1_STAGES.map(({ stage }) => stage).filter((stage) => grade1StageReady(stage)),
  });
  // The Vietnamese part and the two subject headings stand only once a Vietnamese stage
  // is open for this child; until then the dialog and its name are the maths ones.
  const vietOpen = viet1Allowed(activeLearner()) && anyVietStageReady();
  const vietRows = vietOpen
    ? viet1Progress({
        stageStars: snapshot?.levelProgress[VIET1_LEVEL]?.stageStars ?? [],
        factStats: snapshot?.factStats ?? {},
        readyStages: Array.from({ length: 24 }, (_, i) => i + 1).filter((stage) =>
          vietStageReady(stage),
        ),
      })
    : null;
  openDialog(
    tg(vietOpen ? 'titleBoth' : 'title'),
    grade1MathsProgressHtml(rows, vietRows),
    'grade1-progress',
  );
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
