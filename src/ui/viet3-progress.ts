// The parent's grade-3 Vietnamese progress, under the progress tab of the sticker book:
// a part of its own, a row per block met. While the subject is closed, or no block has
// been met, it adds nothing at all, so the tab is the one it always was.
import './grade1-maths-progress.css';
import { type Viet3ProgressRow, viet3Progress } from '../learning/viet3-progress';
import { VIET3_LEVEL, viet3Allowed } from '../viet3/viet3-access';
import { anyViet3StageReady, viet3StageReady } from '../viet3/viet3-readiness';
import { VIET3_STAGES, viet3BlockName } from '../viet3/viet3-stages';
import { activeLearner } from './active-learner';
import { tg } from './grade1-maths-progress-strings';
import { progressBlockRowHtml } from './progress-block-row';
import { connectedStore } from './progress-sync';

/** The part itself, or nothing when there is no block to show. */
export function viet3ProgressHtml(rows: readonly Viet3ProgressRow[]): string {
  if (rows.length === 0) return '';
  const body = rows.map((row) => progressBlockRowHtml(row, viet3BlockName(row.block), 'viet3'));
  return `<section class="g1-progress-section"><h2 class="g1-progress-section__title">${tg('vietSection')}</h2><div class="g1-progress-rows">${body.join('')}</div></section>`;
}

/** The blocks this child has met, for the progress tab. */
export function viet3ProgressPartHtml(): string {
  if (!viet3Allowed(activeLearner()) || !anyViet3StageReady()) return '';
  const snapshot = connectedStore()?.getSnapshot();
  return viet3ProgressHtml(
    viet3Progress({
      stageStars: snapshot?.levelProgress[VIET3_LEVEL]?.stageStars ?? [],
      factStats: snapshot?.factStats ?? {},
      readyStages: VIET3_STAGES.map(({ stage }) => stage).filter((stage) => viet3StageReady(stage)),
    }),
  );
}
