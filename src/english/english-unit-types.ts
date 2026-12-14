// Word, unit and book-pack shapes: what a stage holds and what a pack sends.

import type { EnglishBookId, EnglishSkillId } from './english-core-types';
import type { EnglishItem } from './english-item-types';
import type { EnglishScriptSlot } from './english-workbook-item-types';

/** One word in the bank: English word, Vietnamese gloss, emoji/SVG picture or none. */
export interface EnglishWord {
  readonly word: string;
  readonly gloss: string;
  readonly picture: string | null;
}

/** A stage's sample content (2A maps units to stages in `units.ts`). */
export interface EnglishUnit {
  readonly id: string;
  readonly stage: number;
  readonly title: string;
  readonly skillIds: readonly EnglishSkillId[];
  readonly words: readonly EnglishWord[];
  readonly items: readonly EnglishItem[];
  /** Rounds in this stage's run (expansion Phase 0; absent = the book's 8). */
  readonly rounds?: number;
  /** What the stage is for (absent = a plain unit stage). */
  readonly kind?: 'unit' | 'review' | 'reading' | 'phonics';
  /** Which block the stage belongs to (1A/2A own the grouping). */
  readonly block?: string;
  /** Fixed rounds in order (length = rounds): the run plays these instead of planning. */
  readonly script?: readonly EnglishScriptSlot[];
  /** Finished content a child may play (the LOOK workbook gates its stages on it). */
  readonly ready?: true;
}

/**
 * A book pack (or a synthetic fixture): version 1, optional stage, the items,
 * and optional image data by id (the `'images'` part of the pack contract).
 * `book` names the book the pack belongs to (absent = `cec`, the island);
 * the validator checks the items against that book's skill ids.
 */
export interface EnglishPack {
  readonly version: 1;
  readonly stage?: number;
  readonly book?: EnglishBookId;
  readonly items: readonly EnglishItem[];
  /** The book stage each item belongs to, index for index (the `items` part sends it). */
  readonly itemStages?: readonly number[];
  readonly images?: Readonly<Record<string, string>>;
}
