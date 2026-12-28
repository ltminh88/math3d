// What a map draw shows, and the corner minimap that rests while the world is
// paused behind the big map or a dialog: each minimap draw makes the browser
// composite the whole page under the blurred glass, so while paused it draws
// only when its box has changed size or the bridge has grown, once.

import { expansionRegionText } from '../config/expansion-region-strings';
import { translateText } from '../i18n/legacy-translator';
import { drawMap, type MapDrawState } from '../map/map-render';
import { prepareMapCanvas } from '../map/map-view-transform';
import { gameState, getWorld } from './game-state';
import { byId } from './icons';

export function mapDrawState(labels: boolean, withSelection = labels): MapDrawState {
  const world = getWorld();
  const position = world.player.position;
  return {
    player: { x: position.x, z: position.z, facing: world.player.rotation.y },
    milo: { x: world.milo.position.x, z: world.milo.position.z },
    bridge: gameState.progress.bridge,
    questComplete: gameState.progress.questComplete,
    selected: withSelection ? gameState.selectedRegionId : undefined,
    labels,
    avoidLabelOverlap: true,
    translate: translateText,
    time: performance.now() / 1000,
    expansion: { name: (region) => expansionRegionText(region, 'name') },
  };
}

let minimapDrawnAs = '';

/** The next frame draws the minimap whatever it shows, also behind a dialog. */
export function forgetMinimap(): void {
  minimapDrawnAs = '';
}

/** Redraws the corner minimap, centred on the player and rotated with the camera. */
export function drawMinimap(worldPaused = false): void {
  const canvas = byId<HTMLCanvasElement>('minimap-canvas');
  const { bridge, questComplete } = gameState.progress;
  const shownAs = [
    canvas.clientWidth,
    canvas.clientHeight,
    Math.min(devicePixelRatio || 1, 2),
    bridge,
    questComplete,
  ].join('|');
  if (worldPaused && shownAs === minimapDrawnAs) return;
  minimapDrawnAs = shownAs;
  const { ctx, w, h } = prepareMapCanvas(canvas);
  const world = getWorld();
  const position = world.player.position;
  const view = { cx: position.x, cz: position.z, scale: w / 70, rotation: world.heading };
  drawMap(ctx, w, h, view, mapDrawState(false));
}
