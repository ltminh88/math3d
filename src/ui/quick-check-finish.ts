// The quick-check finish screen (boost, Phase 5B): no score, no coins —
// only what we will practise together. Focus skills are the probed skills
// whose weakScore (4A) reads weak after the check's answers are committed,
// strongest first, at most 3. When none reads weak, the no-focus line shows.
import type { FactKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import { weakScore } from '../learning/weak-skill-score';
import type { GameStore } from '../store/game-store-api';
import { closeDialog, openDialog } from './dialog';
import { byId } from './icons';
import { destroyQuickCheckRun } from './quick-check-run';
import { tq } from './quick-check-strings';

/** The probed skills, in check order (add-sub first, then the length skills). */
export const QUICK_CHECK_FOCUS_SKILLS: readonly string[] = [
  'add-sub-bug-choice',
  'meas-len-convert-far',
  'meas-len-convert',
  'meas-len-mixed',
  'meas-len-compare',
];

const focusLabelKey = (
  id: string,
): 'focusAddSub' | 'focusConvert' | 'focusMixed' | 'focusCompare' => {
  switch (id) {
    case 'meas-len-mixed':
      return 'focusMixed';
    case 'meas-len-compare':
      return 'focusCompare';
    case 'meas-len-convert':
    case 'meas-len-convert-far':
      return 'focusConvert';
    default:
      return 'focusAddSub';
  }
};

/** Weak means weakScore >= 0.4, the same threshold "Học tiếp" uses (4A). */
export const QUICK_CHECK_FOCUS_THRESHOLD = 0.4;

/** The focus skill ids, strongest first, at most 3. Pure, node-testable. */
export function quickCheckFocusSkills(
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
): readonly string[] {
  return QUICK_CHECK_FOCUS_SKILLS.map((id) => ({
    id,
    // An unattempted skill reads as fully accurate (the 4A call-site pattern).
    score: weakScore(stats[`sk:${id}` as FactKey] ?? { attempts: 0, correct: 0 }),
  }))
    .filter((s) => s.score >= QUICK_CHECK_FOCUS_THRESHOLD)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((s) => s.id);
}

export function quickCheckFinishHtml(
  stats: Readonly<Record<FactKey, FactStat | undefined>>,
): string {
  const focus = quickCheckFocusSkills(stats);
  const line =
    focus.length > 0
      ? tq('focusLine', { skills: focus.map((id) => tq(focusLabelKey(id))).join(', ') })
      : tq('noFocus');
  return `<p class="dialog-copy">${line}</p><button type="button" class="primary wide" id="quick-check-back">${tq('backToWorld')}</button>`;
}

/** Shows the finish screen (the run already committed its answers). */
export function showQuickCheckFinish(store: GameStore): void {
  const stats = store.getSnapshot().factStats;
  if (!openDialog(tq('finishTitle'), quickCheckFinishHtml(stats), 'daily')) return;
  byId('quick-check-back').onclick = () => {
    destroyQuickCheckRun();
    closeDialog();
  };
}
