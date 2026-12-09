// Progress view model (boost, Phase 6B): rows for the parent "Tiến bộ" tab in the
// sticker book. Pure, node-only: it derives from the fact stats the game already
// records (attempts, Leitner box, last-10 mask, labelled bugs) and never changes
// the save schema. Titles and bug labels resolve in the UI (progress-view.ts),
// so this module stays language-neutral: rows carry ids, not text.
import type { Misconception } from '../reasoning/reasoning-types';
import { FOCUS_SKILL_IDS, isFocusSkillKey } from './focus-skills';
import type { FactStat } from './learning-types';
import { labelledBugs, recentAccuracy } from './weak-skill-score';

/** One row of the parent progress view. */
export interface ProgressRow {
  /** Catalog skill id (without the `sk:` prefix). */
  skillId: string;
  /** Accuracy of the last 10 first tries, 0..1 (recentAccuracy's guards apply). */
  accuracy10: number;
  /** Leitner box, clamped to the 5 ladder steps. */
  ladder: number;
  /** Labelled bugs (seen at least twice in the last 5), first-appearance order. */
  bugs: readonly Misconception[];
}

const clampLadder = (box: number): number => Math.min(5, Math.max(1, box));

/** Rows for every attempted focus skill, weakest first. */
export function progressRows(factStats: Readonly<Record<string, FactStat>>): ProgressRow[] {
  const rows: ProgressRow[] = [];
  for (const id of FOCUS_SKILL_IDS) {
    const stat = factStats[`sk:${id}`];
    if (!stat || stat.attempts < 1) continue;
    rows.push({
      skillId: id,
      accuracy10: recentAccuracy(stat),
      ladder: clampLadder(stat.box),
      bugs: labelledBugs(stat),
    });
  }
  rows.sort((a, b) => {
    if (a.accuracy10 !== b.accuracy10) return a.accuracy10 - b.accuracy10;
    if (a.ladder !== b.ladder) return a.ladder - b.ladder;
    if (a.bugs.length !== b.bugs.length) return b.bugs.length - a.bugs.length;
    return a.skillId < b.skillId ? -1 : a.skillId > b.skillId ? 1 : 0;
  });
  return rows;
}

/** True when the fact key belongs to a focus skill with at least one attempt. */
export function isProgressRowKey(
  key: string,
  factStats: Readonly<Record<string, FactStat>>,
): boolean {
  if (!isFocusSkillKey(key)) return false;
  return (factStats[key]?.attempts ?? 0) >= 1;
}
