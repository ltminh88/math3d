// What the island level shell hands the English run, and what the run
// resolves with. The run itself lives in `english-run.ts`.

import type { EnglishBook } from '../../english/english-books';
import type { EnglishItemKind } from '../../english/english-types';
import type { RewardPolicy } from '../../learning/reward-policy';
import type { LevelLearning } from '../../levels/shared/level-types';

/** What the island level shell hands the run: its book, stage, DOM root and learning services. */
export interface EnglishRunPort {
  /** The book this run drills (units, skills and pack key come from it). */
  readonly book: EnglishBook;
  /** Stage of this run (1-based; the book holds the stages). */
  readonly stage: number;
  /** Stages that keep the 1-star gate, from the level definition (default 8). */
  readonly legacyStages?: number;
  /** Overlay root for the run's DOM; removed on exit. */
  readonly ui: HTMLElement;
  /** Leitner stats + recorder (answers land under `sk:en-*`). */
  readonly learning: LevelLearning;
  /**
   * Abort mid-run: the level shell passes this in so leaving the level
   * stops the run instead of stranding its widget.
   * On abort the widget is removed, the run resolves `{completed: false}`,
   * and a question not answered yet is not recorded.
   */
  readonly signal?: AbortSignal;
  /** A round was just answered correctly (k correct of n rounds), called the
   * moment the praise shows, before Next — the scene walks its child. */
  readonly onCorrect?: (k: number, n: number) => void;
  /** A new round's item is about to show (0-based round, item kind). */
  readonly onRound?: (round: number, kind: EnglishItemKind) => void;
}

export interface EnglishRunResult {
  /** All rounds played: the level counts as completed (stars, bonus). */
  readonly completed: boolean;
  /** Rounds played in this run (the stage's rounds in a full run). */
  readonly roundsPlayed: number;
  readonly correctCount: number;
  /** Absent = full. The first-clear bonus scales by this (runBonusOf over the rounds played). */
  readonly bonusPolicy?: Exclude<RewardPolicy, 'full'>;
}
