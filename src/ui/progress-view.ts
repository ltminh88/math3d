// Progress view rendering (parent "Tiến bộ" tab): pure HTML from progress rows.
// The tab itself lives in the sticker book (sticker-book.ts); this module only
// renders the rows, so it stays testable without a DOM.
import type { ProgressRow } from '../learning/progress-view-model';
import { bugLabel, skillTitle, ts } from './progress-view-strings';

/** One row: title, counted accuracy, ladder step, labelled bugs (or the no-bugs line). */
export function progressRowHtml(row: ProgressRow): string {
  const score =
    row.basis === 'recent'
      ? ts('accuracy', { correct: row.correct, tried: row.tried })
      : ts('accuracyPct', { pct: Math.round(row.accuracy10 * 100) });
  const dots = '●'.repeat(row.ladder) + '○'.repeat(5 - row.ladder);
  const bugs =
    row.bugs.length > 0
      ? `<p class="progress-row__bugs"><span class="progress-row__bugs-label">${ts('bugsHeading')}:</span> ${row.bugs.map((bug) => bugLabel(bug)).join('; ')}</p>`
      : `<p class="progress-row__bugs">${ts('noBugs')}</p>`;
  return `<article class="progress-row" data-skill="${row.skillId}"><h3 class="progress-row__title">${skillTitle(row.skillId)}</h3><p class="progress-row__stats"><span class="progress-row__accuracy">${score}</span><span class="progress-row__ladder" aria-hidden="true">${dots}</span><span class="progress-row__ladder-text">${ts('ladder', { n: row.ladder })}</span></p>${bugs}</article>`;
}

/** The tab content: heading, intro, rows weakest-first (or the empty state). */
export function progressViewHtml(rows: readonly ProgressRow[]): string {
  if (rows.length === 0) {
    return `<h2 class="progress-view__heading">${ts('heading')}</h2><p class="progress-view__intro">${ts('intro')}</p><p class="progress-view__empty">${ts('empty')} ${ts('scope')}</p>`;
  }
  return `<h2 class="progress-view__heading">${ts('heading')}</h2><p class="progress-view__intro">${ts('intro')}</p><div class="progress-view__rows">${rows.map(progressRowHtml).join('')}</div>`;
}
