// One term practice test in the shared practice box, and its result screen:
// ten slots drawn at their own tiers, no hints, no coins, a score out of ten
// for right-first-time answers, the ten areas marked by word and shape, and
// up to three review buttons opening the missed skill's own lesson or stage.
// Grade 3 and grade 1 both come through here; only their slot tables, the
// review resolver and the word for what opens differ.
import { lastRunItems } from '../learning/last-run-items';
import { runStartSeeds } from '../learning/run-start-seed';
import { mulberry32 } from '../learning/seeded-rng';
import {
  planTermTest,
  reviewAreas,
  scoreOf,
  type TermTestOutcome,
  type TermTestSlot,
} from '../learning/term-test-plan';
import { closeDialog, openDialog } from './dialog';
import { byId } from './icons';
import { installLessonTestHook } from './lesson-test-hook';
import { onDialogClosed } from './on-dialog-closed';
import { currentPracticeRun, destroyPracticeRun, startPracticeRun } from './practice-run';
import type { PracticeExamOptions } from './practice-run-types';
import { connectedStore } from './progress-sync';
import { termTestAreaName, tt } from './term-test-strings';
import './term-test.css';
import './term-test-compact.css';

export interface StartTermTestOptions {
  readonly slots: readonly TermTestSlot[];
  readonly seed: number;
  /** The no-repeat scope, e.g. `${profileId}:term-test-grade3`. */
  readonly scope: string;
  /** What a review button opens: 'lesson' labels it "Bài n", 'stage' "Chặng n". */
  readonly kind: 'lesson' | 'stage';
  /** The lesson/stage number that will really open for a missed skill. */
  resolveReview(skillId: string): number;
  /** Whether a drawn question fits its slot (see PracticeExamOptions). */
  fits?: PracticeExamOptions['fits'];
  onReview(n: number): void;
  onClose(): void;
}

const praiseKey = (score: number, total: number) =>
  score === total
    ? 'praiseAll'
    : score === 0
      ? 'praiseZero'
      : score / total >= 0.8
        ? 'praiseHigh'
        : score / total >= 0.5
          ? 'praiseMid'
          : 'praiseLow';

/** Result-screen body: score, praise, the ten areas, review and action buttons. */
export function termTestResultHtml(opts: {
  slots: readonly TermTestSlot[];
  outcomes: readonly TermTestOutcome[];
  kind: 'lesson' | 'stage';
  resolveReview(skillId: string): number;
}): string {
  const { slots, outcomes, kind, resolveReview } = opts;
  const score = scoreOf(outcomes);
  const areas = slots
    .map((slot, i) => {
      const right = outcomes[i]?.firstTry === true;
      const name = termTestAreaName(slot.area);
      const state = tt(right ? 'areaRight' : 'areaReview');
      const mark = right ? '✓' : '↺';
      return `<li class="term-test-area ${right ? 'is-right' : 'is-review'}" aria-label="${tt('areaState', { area: name, state })}"><span class="term-test-area__mark" aria-hidden="true">${mark}</span><span class="term-test-area__name">${name}</span><span class="term-test-area__state">${state}</span></li>`;
    })
    .join('');
  const kindWord = tt(kind === 'lesson' ? 'lessonWord' : 'stageWord');
  const reviews = reviewAreas(slots, outcomes)
    .map((review) => {
      const n = resolveReview(review.skillId);
      const label = tt('reviewButton', { area: termTestAreaName(review.area), kind: kindWord, n });
      return `<button type="button" class="secondary term-test-review" data-review-n="${n}">${label}</button>`;
    })
    .join('');
  return `<div class="term-test-result"><p class="term-test-score">${tt('scoreLine', { score, total: slots.length })}</p><p class="term-test-praise">${tt(praiseKey(score, slots.length))}</p><ul class="term-test-areas">${areas}</ul>${reviews ? `<div class="term-test-reviews">${reviews}</div>` : ''}<div class="term-test-actions"><button type="button" class="secondary" id="term-test-again">${tt('again')}</button><button type="button" class="primary" id="term-test-close">${tt('close')}</button></div></div>`;
}

/** The seed of the next test after one seeded `seed`: drawn from the old
 * seed first, so the very first press already deals a different test
 * (seedFor alone returns its base on a scope's first start), then passed
 * through the start counter so later presses keep moving. */
export function nextTermTestSeed(seed: number, scope: string): number {
  const drawn = Math.floor(mulberry32(seed)() * 2 ** 32);
  return runStartSeeds.seedFor(scope, drawn);
}

/** Starts one test; "Làm đề khác" starts another with a fresh seed. */
export function startTermTest(opts: StartTermTestOptions): void {
  const store = connectedStore();
  if (!store) return;
  const { keys, tiers } = planTermTest(opts.slots, mulberry32(opts.seed));
  const outcomes: TermTestOutcome[] = [];
  let closed = false;
  const notifyClose = () => {
    if (closed) return;
    closed = true;
    opts.onClose();
  };
  startPracticeRun({
    store,
    keys,
    seed: opts.seed,
    kind: 'lesson',
    titleFor: (index, total) => `${tt('title')} · ${tt('questionOf', { n: index + 1, total })}`,
    lastRun: lastRunItems.begin(opts.scope),
    exam: {
      tiers,
      fits: opts.fits,
      badges: opts.slots.map((slot) => termTestAreaName(slot.area)),
      onOutcome: (outcome, index) => {
        outcomes[index] = {
          skillId: outcome.factKey.replace(/^sk:/, ''),
          firstTry: outcome.correct && outcome.firstTry,
        };
      },
    },
    onFinish: (earned) => {
      // Closed after the last answer without asking for the result: the
      // answers are kept, no result screen, as a lesson run does.
      if (earned.closed) {
        notifyClose();
        return;
      }
      showResult(opts, outcomes, notifyClose);
    },
    testHook: {
      install: installLessonTestHook,
      remove: () => {
        delete window.__lesson;
      },
    },
  });
  // The dialog's own X, mid-test or on the result screen, ends the test.
  const signal = currentPracticeRun()?.signal.signal;
  if (signal) onDialogClosed(signal, notifyClose);
}

function showResult(
  opts: StartTermTestOptions,
  outcomes: readonly TermTestOutcome[],
  notifyClose: () => void,
): void {
  openDialog(
    tt('title'),
    termTestResultHtml({
      slots: opts.slots,
      outcomes,
      kind: opts.kind,
      resolveReview: opts.resolveReview,
    }),
    'lesson',
  );
  const content = byId('dialog-content');
  for (const button of content.querySelectorAll<HTMLButtonElement>('[data-review-n]')) {
    button.onclick = () => {
      const n = Number(button.dataset.reviewN);
      destroyPracticeRun();
      opts.onReview(n);
    };
  }
  byId('term-test-again').onclick = () => {
    destroyPracticeRun();
    startTermTest({ ...opts, seed: nextTermTestSeed(opts.seed, opts.scope) });
  };
  byId('term-test-close').onclick = () => {
    destroyPracticeRun();
    closeDialog();
    notifyClose();
  };
}
