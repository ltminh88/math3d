// Test builds only: opens the real practice dialog on one chosen question. A lesson or a
// daily run draws its own, so a spec that has to see every kind of picture in every state
// would have to play for hours.
import { skillKey } from '../../learning/fact-key';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { renderPromptFor } from '../../practice/family-prompt-registry';
import { familyOfSkill, itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { mountSkillItem, skillItemHtml } from '../../ui/daily-skill-item';
import { openDialog } from '../../ui/dialog';
import { type PlannedStep, plannedSteps } from './planned-steps';

export interface OpenedPracticeItem {
  /** The right answers, step by step. */
  steps: PlannedStep[];
  /** The kind of the picture above the steps, or null for a question without one. */
  picture: string | null;
}

let shown: { destroy(): void } | null = null;

export function openPracticeItem(
  skillId: string,
  seed: number,
  tier: SkillTier,
): OpenedPracticeItem {
  shown?.destroy();
  const item: PracticeItem = itemForSkill(skillId, mulberry32(seed), tier);
  openDialog('Bài 51 · Câu 2/6', skillItemHtml(1, 6, null), 'lesson');
  shown = mountSkillItem(
    { skillId, tier, factKey: skillKey(skillId), item },
    false,
    new AbortController().signal,
    { onAnswered: () => {}, onNext: () => {}, onLeave: () => {} },
  );
  return {
    steps: plannedSteps(item, renderPromptFor(familyOfSkill(skillId))),
    picture: item.scene?.kind ?? null,
  };
}
