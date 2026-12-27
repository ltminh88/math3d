// The English branch of the practice run (R114, split out of practice-run.ts):
// one English item in the shared dialog. The widget loads lazily (dynamic
// import) so the daily dialog's chunk does not carry it until the first
// English item is shown; a failed chunk shows the load-failed toast and skips
// the item instead of leaving the dialog stuck (offline, or a stale tab whose
// chunk hash the new deploy deleted). The previous item's Next button is
// locked while the chunk loads, so a second tap cannot advance twice and
// silently skip this item.

import { unitForSkill } from '../english/content/units';
import { generateItem } from '../english/engine/item-generators';
import { kindsForSkill } from '../english/engine/item-planner';
import type { EnglishItemKind, EnglishSkillId } from '../english/english-types';
import { LOOK_SKILL_IDS } from '../english/look-skill-ids';
import type { FactKey } from '../learning/fact-key';
import { mulberry32 } from '../learning/seeded-rng';
import type { QuestionOutcome } from '../learning/session-recorder';
import { skillTierOf } from '../learning/skill-tiers';
import { tl } from '../levels/shared/level-host-strings';
import { openDialog } from './dialog';
import { byId } from './icons';
import type { PracticeRunState } from './practice-run';
import { runItemNote } from './practice-run-types';
import { showToast } from './toast-and-persist';

export interface EnglishStepCallbacks {
  onAnswered(outcome: QuestionOutcome): void;
  onNext(): void;
  onLeave(): void;
}

/**
 * True when an English skill renders — judged on the item, never on the
 * skill's family: its generator can build an item for it from its home unit.
 * The widget itself loads lazily at render time, so this only proves the
 * content exists.
 */
export function isEnglishKeyRenderable(id: string, box: number): boolean {
  const skillId = id as EnglishSkillId;
  // Look skills: the Look schema test proves the generator builds an item for
  // every Look skill from its home unit, so a Look skill is renderable. The
  // content itself stays in the Look chunk — the daily item loads it with its
  // dynamic import, never here (this module rides the practice-run chunk).
  if ((LOOK_SKILL_IDS as readonly string[]).includes(skillId)) return true;
  try {
    const kinds = kindsForSkill(skillId);
    generateItem(
      skillId,
      kinds[0] as EnglishItemKind,
      skillTierOf({ box }),
      unitForSkill(skillId),
      mulberry32(0),
    );
    return true;
  } catch {
    return false;
  }
}

/** Locks the previous item's Next button so a second tap cannot advance twice. */
export function lockPreviousNext(): void {
  // No DOM in the node test run — nothing to lock there.
  if (typeof document === 'undefined') return;
  const root = byId('dialog-content');
  // The previous item is a skill/English item (.daily-next) or a quiz fact
  // (#next-question); either stays clickable until the new dialog opens.
  for (const selector of ['.daily-next', '#next-question']) {
    const button = root.querySelector(selector) as HTMLButtonElement | null;
    if (button) button.disabled = true;
  }
}

/**
 * Shows one English item: locks Next, loads the widget chunk, then opens the
 * dialog. `getRun` reads the live run — the run may have ended (leave /
 * finish) while the chunk was in flight, in which case nothing is shown.
 */
export async function renderEnglishItemStep(
  key: FactKey,
  skillId: EnglishSkillId,
  title: string,
  isLast: boolean,
  getRun: () => PracticeRunState | null,
  cb: EnglishStepCallbacks,
): Promise<void> {
  lockPreviousNext();
  let mod: typeof import('./english/english-daily-item');
  try {
    mod = await import('./english/english-daily-item');
  } catch {
    showToast(tl('loadFailed'));
    cb.onNext();
    return;
  }
  const run = getRun();
  if (!run || run.keys[run.index] !== key) return;
  const { store } = run;
  if (
    !openDialog(title, mod.englishItemHtml(run.index, run.keys.length, runItemNote(run)), run.kind)
  )
    return;
  const stat = store.getSnapshot().factStats[key];
  const mounted = mod.mountEnglishDailyItem({
    skillId,
    box: stat?.box ?? 1,
    isLast,
    rng: run.rng,
    seen: [...(stat?.seen ?? []), ...run.shown],
    previous: run.lastRun.previous,
    shown: [...run.shown],
    signal: run.signal.signal,
    cb,
  });
  run.shown.push(mounted.fingerprint);
  // Recorded at show time, mirroring the maths skill step: a run left early
  // still counts as the previous run.
  run.lastRun.record(mounted.fingerprint);
  run.current = { destroy: () => mounted.destroy(), missed: () => null };
}
