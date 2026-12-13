// Shared sweep for the realism tests of the reasoning word problems: each skill is
// drawn once per test file at seeds 0–1999 and tiers 1–3, and prompts are rendered
// in the language a check asks for.
import { type Language, setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { reasoningItemForSkill } from './reasoning-item-for-skill';
import { renderPrompt } from './reasoning-strings';
import type { PromptRef, ReasoningItem } from './reasoning-types';

export const SEEDS = 2000;
export const TIERS: readonly SkillTier[] = [1, 2, 3];

/** The reasoning skills whose stories the realism sweep covers. */
export const STORY_SKILLS = [
  'wp-times-then-add',
  'wp-times-then-sub',
  'wp-divide-then-add',
  'wp-divide-then-sub',
  'wp-more-less-then-total',
  'wp-unit-then-times',
  'wp-times-compare',
  'wp-difference-compare',
  'div-rem-floor',
  'unknown-add-sub-wp',
  'unknown-mul-div-wp',
  'expr-from-story',
  'expr-choose-sign',
  'pattern-skip-count',
  'times-more-vs-times',
] as const;

const drawn = new Map<string, readonly ReasoningItem[]>();

/** Every item of `skillId` for seeds 0–1999 at tiers 1–3 (drawn once, then reused). */
export function sweep(skillId: string): readonly ReasoningItem[] {
  const cached = drawn.get(skillId);
  if (cached) return cached;
  const items: ReasoningItem[] = [];
  for (const tier of TIERS)
    for (let seed = 0; seed < SEEDS; seed++)
      items.push(reasoningItemForSkill(skillId, mulberry32(seed), tier));
  drawn.set(skillId, items);
  return items;
}

/** The items of `skills` whose story key is one of `keys`. */
export const withKeys = (
  skills: readonly string[],
  keys: readonly string[],
): readonly ReasoningItem[] =>
  skills.flatMap((id) => sweep(id).filter((item) => keys.includes(item.story.key)));

/** The story, then every step prompt and option label of an item. */
export function promptsOf(item: ReasoningItem): PromptRef[] {
  const out: PromptRef[] = [item.story];
  for (const s of item.steps) {
    out.push(s.prompt);
    if (s.kind === 'choice' || s.kind === 'multi') out.push(...s.options.map((o) => o.label));
    if (s.kind === 'verdict') out.push(s.statement, ...(s.fix ? [s.fix.prompt] : []));
  }
  return out;
}

/** Runs `check` with the prompts rendered in `lang`, then switches back to Vietnamese. */
export function inLanguage<T>(lang: Language, check: () => T): T {
  setLanguage(lang);
  try {
    return check();
  } finally {
    setLanguage('vi');
  }
}

/** The rendered story and step prompts (no option labels), in the current language. */
export const textsOf = (item: ReasoningItem): string[] => [
  renderPrompt(item.story),
  ...item.steps.map((s) => renderPrompt(s.prompt)),
];

export const num = (item: ReasoningItem, key: string): number => Number(item.story.params?.[key]);
export const nounOf = (item: ReasoningItem): string => String(item.story.params?.item);

/** Where a failing item comes from: skill, tier, key and its Vietnamese story. */
export const whereOf = (item: ReasoningItem): string =>
  `${item.skillId} t${item.tier} ${item.story.key}: ${inLanguage('vi', () => renderPrompt(item.story))}`;
