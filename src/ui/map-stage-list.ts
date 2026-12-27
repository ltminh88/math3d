// World map stage list (expansion Phase 2A): the replay picker for a multi-stage
// level, grouped by block like the English home. Pure HTML: the overlay renders
// it into the region detail panel. Locked stages render disabled; a locked stage
// past the legacy stages shows the 2-star hint; a locked workbook stage names the LOOK stage
// that opens it. Enterable rows keep today's text ("Chặng n · m sao") so the existing replay
// e2e still holds.
import { ISLAND_BLOCK_STARTS } from '../levels/island/island-stage-plan';
import { LOOK_BLOCK_STARTS } from '../levels/look/look-stage-plan';
import { LOOK_EX_BLOCK_STARTS } from '../levels/look-ex/look-ex-stage-plan';
import { LOOK_WB_BLOCK_STARTS } from '../levels/look-wb/look-wb-stage-plan';
import { tl } from '../levels/shared/level-host-strings';
import { type StageProgress, stageStatus } from '../levels/shared/level-stages';
import { groupStages } from '../levels/shared/stage-blocks';

export interface MapStageListInput extends StageProgress {
  readonly levelId: string;
  /** First stage of each block; omitted means the level's stage plan (one block). */
  readonly blockStarts?: readonly number[];
  /** The level's own hint under a locked row (LevelDefinition.stageLockedHint). */
  readonly lockedHint?: (stage: number) => string;
}

/** Block starts for a level: the English stage plans (main chunk), else one block. */
function mapBlockStarts(levelId: string): readonly number[] {
  if (levelId === 'island') return ISLAND_BLOCK_STARTS;
  if (levelId === 'look') return LOOK_BLOCK_STARTS;
  if (levelId === 'look-wb') return LOOK_WB_BLOCK_STARTS;
  if (levelId === 'look-ex') return LOOK_EX_BLOCK_STARTS;
  return [1];
}

/** The hint under a locked row: the level's own hint, else the 2-star rule past the legacy stages. */
function lockedHint(input: MapStageListInput, stage: number): string {
  if (input.lockedHint) return `<small>${input.lockedHint(stage)}</small>`;
  const legacy = input.legacyStages ?? input.stages;
  return stage > legacy ? `<small>${tl('mapStageLockedHint')}</small>` : '';
}

/** Grouped replay rows for one level (`<div class="map-replay-list">`). */
export function mapStageListHtml(input: MapStageListInput): string {
  const progress: StageProgress = input;
  const blocks = groupStages(
    input.stages,
    input.blockStarts ?? mapBlockStarts(input.levelId),
    progress,
  );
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
        const hint = locked ? lockedHint(input, stage) : '';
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

/** The phones and iPads on which places are one sideways row above a stage list that scrolls on
 * its own: the screens `map-stages-phone.css` asks for. */
export const STAGE_PANEL =
  '(max-width: 700px) and (orientation: portrait), (min-width: 540px) and (max-height: 480px) and (orientation: landscape), (min-width: 744px) and (max-width: 834px) and (max-aspect-ratio: 21 / 20)';

/** Scrolls the current block (holding the next stage) into view inside the list. */
export function scrollCurrentMapBlockIntoView(detail: HTMLElement): void {
  // On a phone the block goes to the top of the list, so its rows follow it
  // into sight; 'nearest' would leave the title at the list's lower edge
  // with the rows below the panel. Wider screens keep the gentler scroll.
  const phone = matchMedia(STAGE_PANEL).matches;
  detail
    .querySelector('.map-stage-block.current')
    ?.scrollIntoView({ block: phone ? 'start' : 'nearest' });
}
