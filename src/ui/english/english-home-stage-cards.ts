// English home stage cards (two-modes Phase 2): one card per CEC stage, from the book's
// stage names and the island's saved stage stars. Pure: status, next stage and stars.
// Phase 2A groups the cards by block (stage-blocks.ts); the legacy gate (stages 1–8,
// 1 star) and the 2-star gate after it come from the island stage plan.
import { ENGLISH_BOOKS } from '../../english/english-books';
import islandLevel from '../../levels/island';
import { ISLAND_BLOCK_STARTS, ISLAND_LEGACY_STAGES } from '../../levels/island/island-stage-plan';
import {
  nextStage,
  type StageProgress,
  type StageStatus,
  stageStatus,
} from '../../levels/shared/level-stages';
import { groupStages, type StageBlock } from '../../levels/shared/stage-blocks';
import { stageProgressFor } from '../../levels/shared/stage-progress-for';

export interface EnglishHomeCard {
  readonly stage: number;
  /** Book stage name ('A–D' … 'A–Z'); the home renders it as 'Chữ A–D' / 'Letters A–D'. */
  readonly name: string;
  /** Best stars for the stage, clamped to 0–3. */
  readonly stars: number;
  /** Stars as text ('★★☆'). */
  readonly starsText: string;
  readonly status: StageStatus;
  /** The stage the home highlights (first uncompleted, or the last when all done). */
  readonly next: boolean;
  /** A locked card cannot be tapped. */
  readonly enterable: boolean;
  /** Show the 2-star hint on a locked card past the legacy stages (stage ≥ 9). */
  readonly lockHint: boolean;
}

export interface EnglishHomeBlock extends StageBlock {
  /** The block's cards, in stage order. */
  readonly cards: EnglishHomeCard[];
}

const starsText = (stars: number): string => '★'.repeat(stars) + '☆'.repeat(3 - stars);

/** One card, for a stage of either subject. `next` is the stage the page points at. */
export function stageCard(
  progress: StageProgress,
  stage: number,
  name: string,
  next: number,
): EnglishHomeCard {
  const status = stageStatus(progress, stage);
  const stars = Math.min(3, Math.max(0, progress.stageStars[stage - 1] ?? 0));
  return {
    stage,
    name,
    stars,
    starsText: starsText(stars),
    status,
    next: stage === next,
    enterable: status !== 'locked',
    lockHint: false,
  };
}

export function englishHomeCards(stageStars: readonly number[]): EnglishHomeCard[] {
  const book = ENGLISH_BOOKS.cec;
  const progress = stageProgressFor(islandLevel, { island: { stageStars } });
  const next = nextStage(progress);
  return book.stageNames.map((name, index) => {
    const card = stageCard(progress, index + 1, name, next);
    return {
      ...card,
      lockHint: card.status === 'locked' && card.stage > ISLAND_LEGACY_STAGES,
    };
  });
}

/** The home's blocks (Phase 2A): one block per stage-plan group, cards inside. */
export function englishHomeBlocks(stageStars: readonly number[]): EnglishHomeBlock[] {
  const book = ENGLISH_BOOKS.cec;
  const progress = stageProgressFor(islandLevel, { island: { stageStars } });
  const cards = englishHomeCards(stageStars);
  return groupStages(book.stages, ISLAND_BLOCK_STARTS, progress).map((block) => ({
    ...block,
    cards: cards.slice(block.from - 1, block.to),
  }));
}
