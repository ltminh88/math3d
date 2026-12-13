// Shared sweep for the realism tests of the arithmetic word problems: each skill is
// drawn once per test file at seeds 0–1999 and tiers 1–3, and prompts are rendered in
// the language a check asks for.
import { type Language, setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PracticeItem } from '../practice/practice-scene';
import { arithmeticItemForSkill } from './arithmetic-item-for-skill';
import { renderArithmeticPrompt } from './arithmetic-strings';

export const SEEDS = 2000;
export const TIERS: readonly SkillTier[] = [1, 2, 3];

/** The arithmetic skills that tell a story about things someone owns. */
export const STORY_SKILLS = [
  'add-sub-1000-wp',
  'add-sub-10000-wp',
  'add-sub-100000-wp',
  'add-sub-bar-model-wp',
  'mul-2d-1d-wp',
  'div-2d-1d-wp',
  'mul-3d-1d-wp',
  'mul-div-large-wp',
] as const;

const drawn = new Map<string, readonly PracticeItem[]>();

/** Every item of `skillId` for seeds 0–1999 at tiers 1–3 (drawn once, then reused). */
export function sweep(skillId: string): readonly PracticeItem[] {
  const cached = drawn.get(skillId);
  if (cached) return cached;
  const items: PracticeItem[] = [];
  for (const tier of TIERS)
    for (let seed = 0; seed < SEEDS; seed++)
      items.push(arithmeticItemForSkill(skillId, mulberry32(seed), tier));
  drawn.set(skillId, items);
  return items;
}

/** The items of `skills` whose story key is one of `keys`. */
export const withKeys = (
  skills: readonly string[],
  keys: readonly string[],
): readonly PracticeItem[] =>
  skills.flatMap((id) => sweep(id).filter((item) => keys.includes(item.story.key)));

/** Runs `check` with the prompts rendered in `lang`, then switches back to Vietnamese. */
export function inLanguage<T>(lang: Language, check: () => T): T {
  setLanguage(lang);
  try {
    return check();
  } finally {
    setLanguage('vi');
  }
}

/** The story, every step prompt and every option label, in the current language. */
export const textsOf = (item: PracticeItem): string[] => [
  renderArithmeticPrompt(item.story),
  ...item.steps.flatMap((s) => [
    renderArithmeticPrompt(s.prompt),
    ...('options' in s ? s.options.map((o) => renderArithmeticPrompt(o.label)) : []),
  ]),
];

export const num = (item: PracticeItem, key: string): number => Number(item.story.params?.[key]);
export const nounOf = (item: PracticeItem): string => String(item.story.params?.item ?? '');
export const nameOf = (item: PracticeItem): string => String(item.story.params?.name ?? '');

/** A named child owns the story: it has a name, and the name is not an "o:" owner. */
export const isChildStory = (item: PracticeItem): boolean =>
  typeof item.story.params?.name === 'string' && !nameOf(item).startsWith('o:');

/** Every number of an item: the story params, the number answers and the worked values. */
export const numbersOf = (item: PracticeItem): number[] => [
  ...Object.values(item.story.params ?? {}).filter((v): v is number => typeof v === 'number'),
  ...item.steps.flatMap((s) => (s.kind === 'number' ? [s.answer] : [])),
  ...(item.work ?? []),
];

/** Where a failing item comes from: skill, tier, key and its Vietnamese story. */
export const whereOf = (item: PracticeItem): string =>
  `${item.skillId} t${item.tier} ${item.story.key}: ${inLanguage('vi', () => renderArithmeticPrompt(item.story))}`;
