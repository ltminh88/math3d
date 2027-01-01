// Test support: every remark the slip tables make about a wrong button, with the question it was
// made for, over all maths skills and tiers and a row of seeds. The tests beside it work the claim
// of each remark out again from the numbers and the picture of that question.
import { GRADE1_ENTRIES } from '../grade1/grade1-skill-entries';
import { mulberry32 } from '../learning/seeded-rng';
import { SKILL_CATALOG } from '../learning/skill-catalog';
import { playableSteps } from '../reasoning/reasoning-step-answers';
import type { PromptParams, PromptRef } from '../reasoning/reasoning-types';
import { itemForSkill } from './item-for-skill';
import type { PracticeItem } from './practice-scene';
import { explainWrongAnswer } from './wrong-answer-explanation';

export interface SlipCase {
  /** "skill:tier:seed", to find the question again. */
  readonly at: string;
  readonly skillId: string;
  readonly kind: string;
  /** The prompt key, "word" for every "word_7". */
  readonly form: string;
  readonly story: PromptRef;
  readonly prompt: PromptRef;
  /** The numbers of the story and of the question under it. */
  readonly told: PromptParams;
  readonly scene: unknown;
  readonly wrong: PromptRef;
  readonly right: PromptRef;
  /** What is said about the wrong button; null when the generic sentence stays. */
  readonly remark: { readonly key: string; readonly params?: PromptParams } | null;
}

const SEEDS = 60;

/** Questions that sixty seeds never meet, found by a long search: fruit in crates instead of boxes,
 * three look-alike digits, and a second sign worked out from left to right. */
const RARE: readonly (readonly [string, 1 | 2 | 3, number])[] = [
  ['wp-unit-then-times', 3, 1175],
  ['wp-unit-then-times', 3, 1532],
  ['num-read-write-1000', 3, 9238],
  ['expr-choose-sign', 3, 1844],
];

const MATHS = [...SKILL_CATALOG, ...GRADE1_ENTRIES]
  .map((entry) => entry.id as string)
  .filter((id) => !/^(viet1-|en-)/.test(id));

function casesOf(skillId: string, tier: 1 | 2 | 3, seed: number): SlipCase[] {
  const item = itemForSkill(skillId, mulberry32(seed), tier) as PracticeItem;
  return playableSteps(item).flatMap((step, stepIndex) => {
    if (step.kind !== 'choice') return [];
    const right = step.options.find((option) => option.correct);
    if (!right) return [];
    return step.options
      .filter((option) => !option.correct && option.misconception)
      .map((option) => ({
        at: `${skillId}:${tier}:${seed}`,
        skillId,
        kind: String(option.misconception),
        form: step.prompt.key.replace(/^word_\d+$/, 'word'),
        story: item.story,
        prompt: step.prompt,
        told: { ...step.prompt.params, ...item.story.params },
        scene: item.scene,
        wrong: option.label,
        right: right.label,
        remark: explainWrongAnswer({
          skillId,
          tier,
          item,
          stepIndex,
          answer: option.id,
          missNumber: 1,
        }),
      }));
  });
}

let all: readonly SlipCase[] | undefined;

/** Every wrong button that names its slip, with or without a remark of its own. */
export function slipCases(): readonly SlipCase[] {
  all ??= [
    ...MATHS.flatMap((id) =>
      ([1, 2, 3] as const).flatMap((tier) =>
        Array.from({ length: SEEDS }, (_, seed) => casesOf(id, tier, seed + 1)).flat(),
      ),
    ),
    ...RARE.flatMap(([id, tier, seed]) => casesOf(id, tier, seed)),
  ];
  return all;
}

/** A number of the story or the question. A name that is not there is a fault of the test itself:
 * two missing numbers would be "not equal" and prove nothing. */
export function n(c: SlipCase, name: string): number {
  const value = Number(c.told[name]);
  if (Number.isNaN(value)) throw new Error(`${c.at} ${c.form} tells no ${name}`);
  return value;
}
export const wrongNumber = (c: SlipCase): number => Number(c.wrong.params?.n);
export const rightNumber = (c: SlipCase): number => Number(c.right.params?.n);
export const calculation = (label: PromptRef): string => String(label.params?.text ?? '');

export type Truth = (c: SlipCase) => boolean;

/** The cases whose remark does not hold, as "key at ✗ wrong button"; and the remarks never made. */
export function untrue(truths: Readonly<Record<string, Truth>>): string[] {
  const faults: string[] = [];
  const met = new Set<string>();
  for (const c of slipCases()) {
    const holds = c.remark && truths[c.remark.key];
    if (!c.remark || !holds) continue;
    met.add(c.remark.key);
    if (!holds(c)) faults.push(`${c.remark.key} ${c.at} ✗ ${JSON.stringify(c.wrong)}`);
  }
  const never = Object.keys(truths).filter((key) => !met.has(key));
  return [...faults.slice(0, 40), ...never.map((key) => `${key} is never said`)];
}
