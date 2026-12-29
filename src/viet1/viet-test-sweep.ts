// Shared sweep for the generator tests: 2 000 seeds of every stage and tier, drawn the same
// way each time, plus the key that tells two questions apart — kind, word, what is asked
// about it, and the word shown on the card. Wrong buttons and their order do not make a
// new question.
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { type VietItem, vietItemForStage } from './viet-generators';

export const TIERS: readonly SkillTier[] = [1, 2, 3];

export function items(stage: number, tier: SkillTier, voice: boolean, seeds = 2000): VietItem[] {
  return Array.from({ length: seeds }, (_, seed) =>
    vietItemForStage(stage, mulberry32(seed * 31 + stage * 7 + tier), tier, { voice }),
  );
}

export const choiceOf = (item: VietItem) =>
  item.steps.find((step) => step.kind === 'choice') as
    | Extract<VietItem['steps'][number], { kind: 'choice' }>
    | undefined;

export function questionKey(item: VietItem): string {
  const params = item.story.params ?? {};
  const asked = String(params.initial ?? params.rhyme ?? params.tone ?? params.blank ?? '');
  const verdict = item.steps.find((step) => step.kind === 'verdict');
  const shown = verdict?.kind === 'verdict' ? String(verdict.statement.params?.word ?? '') : '';
  return JSON.stringify([item.kind, item.word, asked, shown]);
}
