// World map stage list (expansion Phase 2A): the replay picker for a multi-stage
// level, grouped by block like the English home. Pure HTML: the overlay renders
// it into the region detail panel. Locked stages render disabled; a locked stage
// past the legacy stages shows the 2-star hint. Enterable rows keep today's
// text ("Chặng n · m sao") so the existing replay e2e still holds.
import { ISLAND_BLOCK_STARTS } from '../levels/island/island-stage-plan';
import { LOOK_BLOCK_STARTS } from '../levels/look/look-stage-plan';
import { tl } from '../levels/shared/level-host-strings';
import { stageStatus } from '../levels/shared/level-stages';
import { groupStages } from '../levels/shared/stage-blocks';

export interface MapStageListInput {
  readonly levelId: string;
  readonly stages: number;
  /** First stage of each block; omitted means the level's stage plan (one block). */
  readonly blockStarts?: readonly number[];
  readonly stageStars: readonly number[];
  readonly legacyStages?: number;
  readonly unlockStars?: number;
}

/** Block starts for a level: the English stage plans (main chunk), else one block. */
function mapBlockStarts(levelId: string): readonly number[] {
  if (levelId === 'island') return ISLAND_BLOCK_STARTS;
  if (levelId === 'look') return LOOK_BLOCK_STARTS;
  return [1];
}

/** Grouped replay rows for one level (`<div class="map-replay-list">`). */
export function mapStageListHtml(input: MapStageListInput): string {
  const progress = {
    stages: input.stages,
    stageStars: input.stageStars,
    legacyStages: input.legacyStages,
    unlockStars: input.unlockStars,
  };
  const blocks = groupStages(
    input.stages,
    input.blockStarts ?? mapBlockStarts(input.levelId),
    progress,
  );
  const legacy = input.legacyStages ?? input.stages;
  const list = blocks
    .map((block, index) => {
      const title = tl('mapBlockMeta', {
        n: index + 1,
        passed: block.passed,
        total: block.to - block.from + 1,
      });
      let rows = '';
      for (let stage = block.from; stage <= block.to; stage++) {
        const locked = stageStatus(progress, stage) === 'locked';
        const stars = Math.min(3, Math.max(0, input.stageStars[stage - 1] ?? 0));
        const hint = locked && stage > legacy ? `<small>${tl('mapStageLockedHint')}</small>` : '';
        rows += `<button class="map-replay-stage${locked ? ' locked' : ''}"${
          locked ? ' disabled' : ''
        } data-replay-level="${input.levelId}" data-replay-stage="${stage}">${tl('mapReplayStage', {
          n: stage,
          stars,
        })}${hint}</button>`;
      }
      return `<div class="map-stage-block${block.open ? ' current' : ''}"><p class="map-stage-block-title">${title}</p>${rows}</div>`;
    })
    .join('');
  return `<div class="map-replay-list">${list}</div>`;
}

/** Scrolls the current block (holding the next stage) into view inside the list. */
export function scrollCurrentMapBlockIntoView(detail: HTMLElement): void {
  detail.querySelector('.map-stage-block.current')?.scrollIntoView({ block: 'nearest' });
}
