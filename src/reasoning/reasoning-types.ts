// Reasoning items: pure data a level or the bridge quiz turns into a step card. Text is never
// built here: every prompt is a string key + params, rendered by reasoning-strings.ts.

import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ClockSnap } from '../time/clock-setter';
import type { Misconception } from './reasoning-misconceptions';

export type { Misconception } from './reasoning-misconceptions';

/** Params of a prompt. A string starting with `i:` names an item noun (`i:candy`), translated when rendered. */
export type PromptParams = Readonly<Record<string, number | string>>;

export interface PromptRef {
  readonly key: string;
  readonly params?: PromptParams;
}

export interface ChoiceOption {
  readonly id: string;
  readonly label: PromptRef;
  readonly correct: boolean;
  /**
   * A drawing the button itself carries, in place of its words: the code of a flat shape of
   * grade 1. The label still names it, for the done line and for a child who hears the page.
   */
  readonly drawing?: string;
  /** Set on every wrong option. */
  readonly misconception?: Misconception;
}

export type ReasoningStep =
  | {
      readonly kind: 'number';
      readonly prompt: PromptRef;
      readonly answer: number;
      /** The unit the answer is measured in, shown beside it when the step settles: "7 cm". */
      readonly unit?: 'cm';
    }
  | {
      readonly kind: 'choice';
      readonly prompt: PromptRef;
      readonly options: readonly ChoiceOption[];
      /** The whole word or sentence the right button completes, for the tick line: a
       * missing-first-sound question settles on the whole word, not the sound alone. */
      readonly solved?: PromptRef;
      /** The sentence the child reads, in pieces joined exactly as written: a string piece is
       * plain text (spaces and punctuation included, nothing added between pieces), a number
       * piece is the index in `options` of a word the child can tap where it stands. */
      readonly inText?: readonly (string | number)[];
    }
  /** Choose all correct options, then "Xong". */
  | {
      readonly kind: 'multi';
      readonly prompt: PromptRef;
      readonly options: readonly ChoiceOption[];
      /** The sentence the child reads, in pieces joined exactly as written: a string piece is
       * plain text (spaces and punctuation included, nothing added between pieces), a number
       * piece is the index in `options` of a word the child can tap where it stands. */
      readonly inText?: readonly (string | number)[];
      /** Exactly this many options must be chosen before "Xong" lights, when
       * the command names a number; without it, any one choice lights it. */
      readonly pick?: number;
    }
  /** Đúng / Sai about `statement`; when false and `fix` is set, a number step asks the right value. */
  | {
      readonly kind: 'verdict';
      readonly prompt: PromptRef;
      readonly statement: PromptRef;
      readonly answer: boolean;
      readonly fix?: { readonly prompt: PromptRef; readonly answer: number };
    }
  /** Set the clock hands to the target time (R37): the child drags the hands or uses
   * the +/− buttons, then "Xong". `snapMinutes` is the minute-hand grid; 60 asks for full hours. */
  | {
      readonly kind: 'set-clock';
      readonly prompt: PromptRef;
      readonly h: number;
      readonly m: number;
      readonly snapMinutes: ClockSnap;
    }
  /** Tap the tiles into the slots in order, then "Xong". `tiles` is the display
   * order (already shuffled by the generator); `answer` lists tile indices in
   * the correct order. A wrong order records the first misplaced tile. */
  | {
      readonly kind: 'order';
      readonly prompt: PromptRef;
      readonly tiles: readonly PromptRef[];
      readonly answer: readonly number[];
      /** The whole word or sentence the tiles make, for the tick line, written as in a
       * book: an ordering question settles on the sentence, not the cards with commas. */
      readonly solved?: PromptRef;
      /** The cards lie in rows, one to be taken from each: first sound, rhyme, tone. `tiles` holds
       * them one row after the other, `answer` the right card of each row. */
      readonly rows?: {
        readonly initials: readonly string[];
        readonly rhymes: readonly string[];
        readonly tones: readonly string[];
      };
    }
  /** Tap left, then right, to pair them; "Xong" checks all pairs. `pairs[i]` is
   * the index into `right` matched with `left[i]`. A wrong pair records the
   * right option's `misconception` when it is tagged. `left` and `right`
   * have equal lengths (2–4 pairs); the kit widget throws otherwise, so a
   * generator (3A's add-sub-match) must emit equal sides.
   *
   * With `groups`, `right` names 2–3 groups and `left` holds 4–6 cards to sort
   * into them, the same number for every group: `pairs[i]` is the group of
   * card `i`, so a group index repeats as often as its share of the cards. */
  | {
      readonly kind: 'match';
      readonly prompt: PromptRef;
      readonly left: readonly PromptRef[];
      readonly right: readonly MatchOption[];
      readonly pairs: readonly number[];
      readonly groups?: true;
    };

/** One side of a `match` step: the label plus the bug it names when picked wrong. */
export interface MatchOption {
  readonly label: PromptRef;
  readonly misconception?: Misconception;
}

export interface ReasoningItem {
  readonly skillId: string;
  readonly tier: SkillTier;
  /** The situation or task shown above the steps. */
  readonly story: PromptRef;
  readonly steps: readonly ReasoningStep[];
  /** Intermediate results the solution passes through (all within the number cap). */
  readonly work: readonly number[];
}

export type ReasoningGenerator = (rng: Rng, tier: SkillTier) => ReasoningItem;
