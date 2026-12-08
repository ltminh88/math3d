// The item one English daily step shows: a kind drawn from the skill's kinds,
// built from the skill's home unit (Look skills from their Look unit).
// 3A: trace skills mount the compact pad — the pad fits the dialog, so
// trace-letter stays in the kind draw (gated per book by the stage map).
// A trace skill lives in no unit, so the unit is the stage-8 review unit and
// the generator draws a random letter (R238-accepted).
import { lookUnitForSkill } from '../../english/content/look/look-units';
import { unitForSkill } from '../../english/content/units';
import { type FreshEnglishItem, freshEnglishItem } from '../../english/engine/fresh-english-item';
import { kindsForSkill } from '../../english/engine/item-planner';
import type { EnglishItemKind, EnglishSkillId } from '../../english/english-types';
import { mergeAvoid } from '../../learning/last-run-items';
import type { Rng } from '../../learning/seeded-rng';
import { skillTierOf } from '../../learning/skill-tiers';
import { englishBookOfSkill } from './english-daily-outcome';

export function drawDailyEnglishItem(
  skillId: EnglishSkillId,
  box: number,
  rng: Rng,
  seen: readonly number[],
  /** What the previous daily run showed: drawn last, like the skill's own `seen`. */
  previous: readonly number[] = [],
  /** What this run already showed: drawn last, after the previous run. */
  shown: readonly number[] = [],
): FreshEnglishItem {
  const unit =
    englishBookOfSkill(skillId) === 'cec' ? unitForSkill(skillId) : lookUnitForSkill(skillId);
  const kinds = kindsForSkill(skillId);
  if (kinds.length === 0) throw new Error('mountEnglishDailyItem: no daily kind');
  const kind = kinds[Math.floor(rng() * kinds.length)] as EnglishItemKind;
  return freshEnglishItem(
    skillId,
    kind,
    skillTierOf({ box }),
    unit,
    rng,
    {},
    mergeAvoid(seen, previous, shown),
  );
}
