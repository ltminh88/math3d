// What the wrong button itself gives away. Every wrong option carries the slip a child makes to
// pick it; one slip covers very different questions, so a remark is looked up by the slip AND the
// form of the question (its prompt key). An entry may look at the numbers of the question and say
// nothing when its remark would not hold: then the generic sentence stays.
import type { Misconception, PromptParams, PromptRef } from '../reasoning/reasoning-types';
import type { WrongAnswerContext, WrongAnswerExplanation } from './wrong-answer-explanation';
import type { WrongAnswerKey } from './wrong-answer-strings';

/** One wrong button: the question it belongs to, what stands on it and what stands on the right one. */
export interface Slip {
  readonly story: string;
  readonly params: PromptParams;
  /** The numbers of the question itself, where the story holds none ("Ngày 7 là thứ mấy?"). */
  readonly asked: PromptParams;
  readonly wrongLabel: PromptRef;
  readonly rightLabel: PromptRef;
  /** The numbers on the two buttons; NaN on a button without one. */
  readonly wrong: number;
  readonly right: number;
  readonly ctx: WrongAnswerContext;
}

type Said = WrongAnswerKey | WrongAnswerExplanation | null;
export type SlipSays = WrongAnswerKey | ((slip: Slip) => Said);
export type SlipTable = {
  readonly [slip in Misconception]?: Readonly<Record<string, SlipSays>>;
};

/** A number of the story by its name; NaN when the story has none. */
export function told(slip: Slip, name: string): number {
  const value = slip.params[name] ?? slip.asked[name];
  return typeof value === 'number' ? value : Number.NaN;
}

/** The remark with the story's own numbers in it; nothing when one of them is missing. */
export function saying(key: WrongAnswerKey, ...names: readonly string[]): (slip: Slip) => Said {
  return (slip) => {
    const params: Record<string, string | number> = {};
    for (const name of names) {
      const value = slip.params[name] ?? slip.asked[name];
      if (value === undefined) return null;
      params[name] = value;
    }
    return { key, params };
  };
}

/** The same remark for several forms of the question. */
export function each(forms: readonly string[], says: SlipSays): Record<string, SlipSays> {
  return Object.fromEntries(forms.map((form) => [form, says]));
}
