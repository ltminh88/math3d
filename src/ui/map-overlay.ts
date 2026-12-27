// Minimap and full-screen world map overlay: drawing, region list/detail panel, open/close.

import { allRegions, anyRegionById, isAreaUnlocked } from '../config/expansion-region-lookup';
import { expansionRegionText } from '../config/expansion-region-strings';
import { type AnyRegion, isExpansionRegion } from '../config/expansion-regions';
import { translateDomTree, translateLongText, translateText } from '../i18n/legacy-translator';
import { enterLevelFromMap, isLevelRunning } from '../levels/shared/level-gates';
import { clearRequestedStage } from '../levels/shared/level-stage-override';
import { areaAtMapPoint } from '../map/map-area-hit-test';
import { drawMap, type MapDrawState } from '../map/map-render';
import {
  computeWorldMapView,
  mapShowsLabels,
  prepareMapCanvas,
  screenToWorld,
} from '../map/map-view-transform';
import { gameState, getWorld } from './game-state';
import { byId, icon } from './icons';
import './map-overlay-short-landscape.css';
import './map-shut-places.css';
import './map-stages-phone.css';
import './map-stages-narrow-and-ipad.css';
import { regionLevelHtml, wireMapLevelSwitches } from './map-region-levels';
import { STAGE_PANEL, scrollCurrentMapBlockIntoView } from './map-stage-list';

function mapDrawState(labels: boolean, withSelection = labels): MapDrawState {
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

/** Redraws the corner minimap, centred on the player and rotated with the camera. */
export function drawMinimap(): void {
  const { ctx, w, h } = prepareMapCanvas(byId<HTMLCanvasElement>('minimap-canvas'));
  const world = getWorld();
  const position = world.player.position;
  const view = { cx: position.x, cz: position.z, scale: w / 70, rotation: world.heading };
  drawMap(ctx, w, h, view, mapDrawState(false));
}

function drawOverlayFrame(): void {
  if (!gameState.mapOpen) return;
  const { ctx, w, h } = prepareMapCanvas(byId<HTMLCanvasElement>('map-canvas'));
  drawMap(ctx, w, h, computeWorldMapView(w, h), mapDrawState(mapShowsLabels(w, h), true));
  requestAnimationFrame(drawOverlayFrame);
}

/** Panel text: original regions stay Vietnamese here (the legacy translator runs on the whole
 * panel, as before); chapter 2 regions come already in the current language. */
const panelText = (region: AnyRegion, field: 'name' | 'subtitle' | 'blurb'): string =>
  isExpansionRegion(region) ? expansionRegionText(region, field) : region[field];

function regionButtonHtml(region: AnyRegion): string {
  const unlocked = isAreaUnlocked(region, gameState.progress.questComplete);
  return `<button class="map-region${unlocked ? '' : ' locked'}" data-region="${region.id}" aria-pressed="${gameState.selectedRegionId === region.id}"><span class="map-region-icon" style="--tint:${region.color}">${unlocked ? region.icon : '🔒'}</span><span><strong>${panelText(region, 'name')}</strong><small>${panelText(region, 'subtitle')}</small></span>${gameState.currentRegionId === region.id ? '<em>Bạn ở đây</em>' : ''}</button>`;
}

/** On a phone the places and the gate switches are sideways rows; keep the
 * chosen one in sight inside its row without scrolling anything else. */
function centreChosenInRow(root: HTMLElement, selector: string): void {
  if (!matchMedia(STAGE_PANEL).matches) return;
  const chosen = root.querySelector<HTMLElement>(selector);
  const row = chosen?.parentElement;
  if (!chosen || !row || row.scrollWidth <= row.clientWidth) return;
  row.scrollLeft = chosen.offsetLeft - row.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2;
  // A button cut at the row's edge is what tells a child the row goes on:
  // when centring happens to leave whole buttons and a gap, nudge the row
  // so the next button is cut, keeping the chosen one whole.
  const rowBox = row.getBoundingClientRect();
  const cut = [...row.children].some((child) => {
    const b = child.getBoundingClientRect();
    return (
      (b.left < rowBox.left - 1 && b.right > rowBox.left + 1) ||
      (b.left < rowBox.right - 1 && b.right > rowBox.right + 1)
    );
  });
  const chosenBox = chosen.getBoundingClientRect();
  if (
    !cut &&
    chosenBox.left - 20 >= rowBox.left &&
    row.scrollLeft < row.scrollWidth - row.clientWidth - 1
  )
    row.scrollLeft += 20;
  else if (!cut && chosenBox.right + 20 <= rowBox.right && row.scrollLeft > 1) row.scrollLeft -= 20;
  else if (!cut)
    row.scrollLeft += chosenBox.left - rowBox.left - Math.min(40, rowBox.width - chosenBox.width);
}

function renderMapPanel(): void {
  byId('map-regions').innerHTML = translateLongText(allRegions().map(regionButtonHtml).join(''));
  const selected = anyRegionById(gameState.selectedRegionId);
  byId('map-detail').innerHTML = selected
    ? translateLongText(
        `<strong>${selected.icon} ${panelText(selected, 'name')}</strong><p>${panelText(selected, 'blurb')}</p>${isAreaUnlocked(selected, gameState.progress.questComplete) ? '' : `<p class="map-locked">${icon('lock')} Mở khóa khi hoàn thành Cây cầu tình bạn</p>`}${regionLevelHtml(selected)}`,
      )
    : '';
  // The current block (holding the next stage) scrolls into view inside the
  // replay list, so the next stage is visible without scrolling after load.
  scrollCurrentMapBlockIntoView(byId('map-detail'));
  centreChosenInRow(byId('map-regions'), '[aria-pressed="true"]');
  centreChosenInRow(byId('map-detail'), '.map-level-switch.current');
  wireMapLevelSwitches(byId('map-detail'), renderMapPanel);
  for (const button of document.querySelectorAll<HTMLElement>('[data-region]')) {
    button.onclick = () => {
      gameState.selectedRegionId = button.dataset.region;
      renderMapPanel();
    };
  }
  // Pop-panel actions: close the map first (it pauses the world), then enter the level.
  for (const button of document.querySelectorAll<HTMLElement>('[data-enter-level]')) {
    button.onclick = () => {
      const levelId = button.dataset.enterLevel;
      if (!levelId) return;
      closeMap();
      void enterLevelFromMap(levelId);
    };
  }
  for (const button of document.querySelectorAll<HTMLElement>('[data-replay-stage]')) {
    button.onclick = () => {
      const levelId = button.dataset.replayLevel;
      const stage = Number(button.dataset.replayStage);
      if (!levelId || !Number.isInteger(stage)) return;
      closeMap();
      void enterLevelFromMap(levelId, stage);
    };
  }
}

/** Opens the world map (only while playing and no dialog is open); pauses the world. */
export function openMap(): void {
  const world = getWorld();
  // A level loading or running owns the screen (closing the map would unpause the world).
  if (!world.active || isLevelRunning() || byId<HTMLDialogElement>('dialog').open) return;
  gameState.mapOpen = true;
  world.paused = true;
  world.clearInput();
  gameState.selectedRegionId = gameState.currentRegionId || undefined;
  byId('world-map').hidden = false;
  renderMapPanel();
  translateDomTree(byId('world-map'));
  byId('close-map').focus();
  requestAnimationFrame(drawOverlayFrame);
}

export function closeMap(): void {
  if (!gameState.mapOpen) return;
  gameState.mapOpen = false;
  byId('world-map').hidden = true;
  // A replay request that never started a run dies here: closing the map without playing
  // must not leave a stage armed for a later entry.
  clearRequestedStage();
  const world = getWorld();
  world.paused = false;
  world.clearInput();
}

export function wireMapOverlay(): void {
  byId('minimap').onclick = openMap;
  byId('open-map').onclick = openMap;
  byId('close-map').onclick = closeMap;
  byId('map-canvas').addEventListener('click', (event) => {
    const canvas = event.currentTarget as HTMLElement;
    const rect = canvas.getBoundingClientRect();
    const view = computeWorldMapView(rect.width, rect.height);
    const point = screenToWorld(
      view,
      rect.width,
      rect.height,
      event.clientX - rect.left,
      event.clientY - rect.top,
    );
    gameState.selectedRegionId = areaAtMapPoint(point.x, point.z)?.id;
    renderMapPanel();
  });
}
