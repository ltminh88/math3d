// The skill branch of the practice run (anti-repeat Phase 3, split out of
// practice-run.ts like the English branch): one learned skill in the shared
// dialog. Draws fresh — the plan avoids the skill's `seen` list, the scope's
// previous run and the fingerprints already shown this run, and the accepted
// fingerprint is pushed onto the run's shown set and recorded as this run's,
// so a run never repeats an item and the next run of the scope avoids them.
import type { FactKey } from '../learning/fact-key';
import type { QuestionOutcome } from '../learning/session-recorder';
import { itemFingerprint } from '../practice/item-fingerprint';
import { mountSkillItem, skillBadgeText, skillItemHtml, skillPlan } from './daily-skill-item';
import { openDialog } from './dialog';
import type { PracticeRunState } from './practice-run';
import { runItemNote } from './practice-run-types';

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
  const stat = run.store.getSnapshot().factStats[key];
  const { previous } = run.lastRun;
  const exam = run.exam;
  const draw = () =>
    skillPlan(
      skillId,
      stat?.box ?? 1,
      run.rng,
      stat?.seen ?? [],
      run.shown,
      previous,
      exam?.tiers[run.index],
    );
  let plan = draw();
  // A question that does not fit its exam slot is drawn again, at most
  // twenty times; skipped questions enter neither shown nor lastRun, which
  // only the accepted question below is recorded into.
  for (let tries = 0; exam?.fits && !exam.fits(plan.item, run.index) && tries < 20; tries++)
    plan = draw();
  const fp = itemFingerprint(plan.item);
  run.shown.push(fp);
  run.lastRun.record(fp);
  run.plan = plan;
  const badge =
    exam?.badges?.[run.index] ??
    (skillId.startsWith('viet3-') ? skillBadgeText(skillId) : undefined);
  openDialog(
    title,
    skillItemHtml(
      run.index,
      run.keys.length,
      runItemNote(run),
      badge,
      exam ? { exam: true } : undefined,
    ),
    run.kind,
  );
  const skill = mountSkillItem(
    plan,
    isLast,
    run.signal.signal,
    cb,
    exam ? { exam: true } : undefined,
  );
  run.current = { destroy: () => skill.destroy(), missed: () => null };
}
