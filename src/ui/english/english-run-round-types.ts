// What one English run round takes from the run, and what it hands back.
import type { ItemPlanner, PlannedRound } from '../../english/engine/item-planner';
import type { PackStageGate } from '../../english/engine/pack-item-pick';
import type {
  EnglishBookId,
  EnglishItem,
  EnglishItemKind,
  EnglishSkillId,
  EnglishUnit,
} from '../../english/english-types';
import type { LastRun } from '../../learning/last-run-items';
import type { RewardPolicy } from '../../learning/reward-policy';
import type { LevelLearning } from '../../levels/shared/level-types';
import type { EnglishRunLive } from './english-run';
import type { EnglishRunSpeech } from './english-run-speech';
import type { EnglishRunShell } from './english-run-widgets';
import type { EnglishSpeaker } from './english-speaker';

export interface EnglishRoundContext {
  /** 0-based round index. */
  readonly round: number;
  readonly total: number;
  readonly planner: ItemPlanner;
  readonly last: PlannedRound | null;
  readonly unit: EnglishUnit;
  readonly bookId: EnglishBookId;
  /**
   * The unit that owns an earlier skill, for review rounds (1A): the round
   * drills the skill from its own unit's words, not the current unit's.
   */
  readonly reviewUnitFor?: (skillId: EnglishSkillId) => EnglishUnit;
  readonly learning: LevelLearning;
  /** The run's previous run in this scope: its items come last in the draw order. */
  readonly lastRun: LastRun;
  readonly packItems: EnglishItem[];
  /** `packItems` with their `img:` refs, index for index: what pick and fingerprints read. */
  readonly packRefItems: EnglishItem[];
  /** The run's stage and each pack item's stage: a later stage's item never fills a round. */
  readonly packGate: PackStageGate;
  readonly usedPack: Set<number>;
  /** Fingerprints of the items this run showed so far, in order (E2 anti-repeat). */
  readonly shown: number[];
  readonly shell: EnglishRunShell;
  readonly speaker: EnglishSpeaker;
  readonly speech: EnglishRunSpeech;
  readonly aborted: () => boolean;
  readonly setLive: (next: EnglishRunLive) => void;
  /** This round was solved, the moment the praise shows (once per round). */
  readonly onSolved?: () => void;
  /** This round's item is about to show (0-based round, item kind). */
  readonly onRound?: (round: number, kind: EnglishItemKind) => void;
}

export type EnglishRoundResult =
  | { readonly aborted: true; readonly last: PlannedRound }
  | {
      readonly aborted: false;
      readonly last: PlannedRound;
      readonly correct: boolean;
      readonly rewardPolicy: RewardPolicy;
    };
