// The level part of the world map's region detail. A region with one gate shows that gate's
// state, "Vào chơi" and the grouped replay list. A region with more gates (the LOOK islet and
// its workbook) adds one switch button per gate and shows the chosen gate's part only, so a
// replay list never mixes two levels' stages.
import type { AnyRegion } from '../config/expansion-regions';
import type { LevelGate } from '../config/level-gate-config';
import { currentGateStatus, gateName, gateStateText } from '../levels/shared/level-gates';
import { tl } from '../levels/shared/level-host-strings';
import { levelDefinition } from '../levels/shared/level-registry';
import { stagesCompleted } from '../levels/shared/level-stages';
import { stageProgressFor } from '../levels/shared/stage-progress-for';
import { visibleLevelGates } from '../levels/shared/visible-level-gates';
import { mapStageListHtml } from './map-stage-list';
import { connectedStore } from './progress-sync';

let chosenLevelId: string | undefined;

/** The gate shown for `gates`: the chosen one when it stands here, else the first. */
function shownGate(gates: readonly LevelGate[]): LevelGate | undefined {
  return gates.find((g) => g.levelId === chosenLevelId) ?? gates[0];
}

function switchHtml(gates: readonly LevelGate[], shown: LevelGate): string {
  if (gates.length < 2) return '';
  const buttons = gates
    .map((g) => {
      const on = g === shown;
      return `<button class="map-level-switch${on ? ' current' : ''}" data-map-level="${g.levelId}" aria-pressed="${on}">${gateName(g)}</button>`;
    })
    .join('');
  return `<div class="map-level-switches">${buttons}</div>`;
}

function gateLevelHtml(gate: LevelGate): string {
  const status = currentGateStatus(gate);
  const line = `<p class="map-gate">${tl('mapGate', { state: gateStateText(gate.levelId, status) })}</p>`;
  const definition = levelDefinition(gate.levelId);
  if (!definition || definition.stages <= 1 || status === 'locked' || status === 'coming-soon') {
    return line;
  }
  const levels = connectedStore()?.getSnapshot().levelProgress ?? {};
  const progress = stageProgressFor(definition, levels);
  const allDone = stagesCompleted(progress) >= definition.stages;
  const list = mapStageListHtml({
    levelId: gate.levelId,
    ...progress,
    lockedHint: definition.stageLockedHint,
  });
  const enter = allDone
    ? ''
    : `<button class="map-enter" data-enter-level="${gate.levelId}">${tl('mapEnter')}</button>`;
  return `${line}${enter}<p class="map-replay-title">${tl('mapReplayTitle')}</p>${list}`;
}

/**
 * Region detail line about levels: the gate state for regions with a level gate, plus the
 * pop-panel actions. A multi-stage level shows "Vào chơi" for its next stage (unless
 * every stage is done) and, below it, the grouped stage list — completed stages replay,
 * locked stages are disabled. One-stage levels and locked/coming-soon gates show the
 * state line only.
 */
export function regionLevelHtml(region: AnyRegion): string {
  const gates = visibleLevelGates().filter((g) => g.regionId === region.id);
  const shown = shownGate(gates);
  if (!shown) return '';
  return `${switchHtml(gates, shown)}${gateLevelHtml(shown)}`;
}

/** Wires the gate switch buttons: a tap shows that gate's part and re-renders the panel. */
export function wireMapLevelSwitches(root: ParentNode, rerender: () => void): void {
  for (const button of root.querySelectorAll<HTMLElement>('[data-map-level]')) {
    button.onclick = () => {
      chosenLevelId = button.dataset.mapLevel;
      rerender();
    };
  }
}
