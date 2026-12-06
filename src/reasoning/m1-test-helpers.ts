// Shared helpers for the M1 second-situations tests (split from
// m1-second-situations.test.ts, R319): draw items, pick story forms, fill the
// hidden terms back in, and render every prompt in vi and en.
import { expect } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningItemForSkill } from './reasoning-item-for-skill';
import { renderPrompt } from './reasoning-strings';
import type { ReasoningItem } from './reasoning-types';

export const TIERS: SkillTier[] = [1, 2, 3];
export const DRAWS = 300;

export function items(skillId: string, tier: SkillTier, n = DRAWS): ReasoningItem[] {
  const out: ReasoningItem[] = [];
  for (let seed = 0; seed < n; seed++)
    out.push(reasoningItemForSkill(skillId, mulberry32(seed), tier));
  return out;
}

export function storyKeys(skillId: string, tier: SkillTier): Set<string> {
  return new Set(items(skillId, tier).map((i) => i.story.key));
}

export function withStory(skillId: string, tier: SkillTier, key: string): ReasoningItem[] {
  return items(skillId, tier).filter((i) => i.story.key === key);
}

export function withStories(
  skillId: string,
  tier: SkillTier,
  keys: readonly string[],
): ReasoningItem[] {
  return items(skillId, tier).filter((i) => keys.includes(i.story.key));
}

export function termsOf(item: ReasoningItem): number[] {
  const answers = item.steps.map((s) => (s.kind === 'number' ? s.answer : NaN));
  let k = 0;
  return String(item.story.params?.terms)
    .split(', ')
    .map((t) => (t === '?' ? (answers[k++] as number) : Number(t)));
}

export function rendersFully(item: ReasoningItem): void {
  for (const lang of ['vi', 'en'] as const) {
    setLanguage(lang);
    const prompts = [item.story];
    for (const s of item.steps) {
      prompts.push(s.prompt);
      if (s.kind === 'choice' || s.kind === 'multi') prompts.push(...s.options.map((o) => o.label));
      if (s.kind === 'verdict') prompts.push(s.statement, ...(s.fix ? [s.fix.prompt] : []));
    }
    for (const p of prompts) {
      const text = renderPrompt(p);
      expect(text, `${lang} ${p.key}`).not.toMatch(/[{}]|^reasoning\.|\bi:[a-z]/);
      expect(text.length).toBeGreaterThan(0);
    }
  }
  setLanguage('vi');
}
