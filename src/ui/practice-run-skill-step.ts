// The skill branch of the practice run (anti-repeat Phase 3, split out of
// practice-run.ts like the English branch): one learned skill in the shared
// dialog. Draws fresh — the plan avoids the skill's `seen` list plus the
// fingerprints already shown this run, and the accepted fingerprint is pushed
// onto the run's shown set, so a run never repeats an item and the next run
// (whose recorder stored these fingerprints into `seen`, Phase 2) avoids them.
import type { FactKey } from '../learning/fact-key';
import type { QuestionOutcome } from '../learning/session-recorder';
import { itemFingerprint } from '../practice/item-fingerprint';
import { mountSkillItem, skillItemHtml, skillPlan } from './daily-skill-item';
import { openDialog } from './dialog';
import type { PracticeRunState } from './practice-run';

export interface SkillStepCallbacks {
  onAnswered(outcome: QuestionOutcome): void;
  onNext(): void;
  onLeave(): void;
}

/**
 * Shows one skill item: plans it fresh from the run's rng, records its
 * fingerprint as shown, then opens the dialog. `getRun` reads the live run.
 */
export function renderSkillItemStep(
  key: FactKey,
  skillId: string,
  title: string,
  isLast: boolean,
  getRun: () => PracticeRunState | null,
  cb: SkillStepCallbacks,
): void {
  const run = getRun();
  if (!run || run.keys[run.index] !== key) return;
  const { store } = run;
  const stats = store.getSnapshot().factStats;
  const plan = skillPlan(skillId, stats[key]?.box ?? 1, run.rng, stats[key]?.seen ?? [], run.shown);
  run.shown.push(itemFingerprint(plan.item));
  run.plan = plan;
  openDialog(title, skillItemHtml(run.index, run.keys.length, run.alreadyCounted), run.kind);
  const skill = mountSkillItem(plan, isLast, run.signal.signal, cb);
  run.current = { destroy: () => skill.destroy(), missed: () => null };
}
