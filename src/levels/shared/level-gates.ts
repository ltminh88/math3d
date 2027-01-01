// The level gates in the world: built once after the world, registered as interactables, and
// refreshed from progress (every 2nd world frame, cheap: DOM and materials change only when a
// gate's status changes). Using a gate either explains why it is closed, says "Sắp ra mắt" when
// its level is not shipped yet, or enters the level through the level host.

import type { LevelGate } from '../../config/level-gate-config';
import { levelAllowed } from '../../learning/content-access';
import { activeLearner } from '../../ui/active-learner';
import { byId } from '../../ui/icons';
import { showToast } from '../../ui/toast-and-persist';
import { buildExpansionWorld } from '../../world/expansion-world-builder';
import type { WorldBuildContext } from '../../world/world-build-context';
import type { WorldPublicApi } from '../../world/world-public-api';
import { enterLevel, enterRequestedStage, setUpLevelHost } from './level-entry';
import { buildLevelGate, type LevelGateView } from './level-gate-builder';
import {
  currentGateStatus,
  gateName,
  gateStateText,
  interactLabel,
  lockedToast,
} from './level-gate-status';
import type { EnterOutcome } from './level-host';
import { tl } from './level-host-strings';
import type { GateStatus } from './level-progression';
import { levelDefinition } from './level-registry';
import { visibleLevelGates } from './visible-level-gates';
import './level-host.css';
import './level-toast-and-reward-pop.css';
import './level-toast-over-english-questions.css';
import './math-panel-compact.css';
import './math-panel-portrait-short.css';
import './math-panel-portrait-zoom.css';
import './math-panel-phone-upright.css';
import './math-panel-phone-upright-pictures.css';
import './math-panel-phone-upright-plain.css';
import './math-panel-phone-upright-low.css';
import './math-panel-phone-upright-low-rounds.css';
import './math-panel-phone-upright-forest.css';
import './math-panel-phone-upright-field.css';
import './math-panel-landscape.css';
import './math-panel-landscape-grid.css';
import './math-panel-landscape-picture.css';
import './math-panel-landscape-sizes.css';
import './fact-family-landscape.css';
import './single-sum-landscape-small.css';
import './level-done-card-compact.css';
import './math-panel-ipad.css';
import './level-notch-landscape.css';
import './ipad-cards-clear-of-buttons.css';
import './level-cards-phone.css';
import './math-panel-landscape-low.css';
import './level-panels-ipad-areas.css';
import './level-panels-ipad.css';
import './level-panels-ipad-portrait.css';
import './level-panels-ipad-cards.css';
import './level-panels-clock-setter.css';
import './level-panels-lowest-wide.css';
import './level-panels-ipad-full.css';
import './level-panels-ipad-side.css';
import './level-panels-ipad-answers.css';
import './remark-above-the-answers.css';
import './ipad-hint-above-the-keys.css';
import './fact-level-panels-ipad.css';
import './fact-level-panels-ipad-portrait.css';
import '../../styles/picture-labels-workshop.css';
import '../../styles/picture-labels-scenes.css';

/** Reach of a gate from its centre (the player stands ~1.9 in front of the portal). */
export const GATE_REACH = 2.6;

interface GateEntry {
  readonly gate: LevelGate;
  readonly view: LevelGateView;
  /** Status + state text last rendered (stars can change while the status stays). */
  rendered: string;
}

const gates: GateEntry[] = [];

export { isLevelRunning } from './level-entry';
export { currentGateStatus, gateName, gateStateText };

/**
 * Enters a level from the map panel — the next stage, or one completed stage to replay.
 * The override is set only when the run can actually start, so a failed entry never leaks
 * a stale stage into a later run. Replaying never re-locks anything and never re-pays the
 * first-completion bonus: a stage 2+ run records only its own `stageStars` slot (merged by
 * max, so earned stars survive) and `firstCompletionBonus` pays only while `completedAt`
 * is still 0.
 *
 * The gate is NOT checked here, by design: the map panel and the English home enter levels
 * the child has not unlocked in the world yet (the island in English mode has no bridge to
 * cross). The gate check lives in `useGate`, for taps on the gate itself.
 * Returns whether the run actually started, so the caller can put its own page back when
 * the entry failed.
 */
export async function enterLevelFromMap(levelId: string, stage?: number): Promise<EnterOutcome> {
  const gate = visibleLevelGates().find((g) => g.levelId === levelId);
  return enterRequestedStage(
    gate && levelDefinition(levelId),
    levelAllowed(activeLearner(), levelId),
    stage,
  );
}

function useGate(gate: LevelGate, world: WorldPublicApi): void {
  if (!world.active || world.paused) return;
  const status = currentGateStatus(gate);
  if (status === 'locked') {
    showToast(lockedToast(gate));
  } else if (status === 'coming-soon') {
    showToast(tl('comingSoonToast'));
  } else {
    void enterLevel(levelDefinition(gate.levelId), levelAllowed(activeLearner(), gate.levelId));
  }
}

function renderGateLabel(entry: GateEntry, status: GateStatus, stateText: string): void {
  const label = byId(`gate-${entry.gate.levelId}-label`);
  label.classList.toggle('locked', status === 'locked');
  label.dataset.status = status;
  (label.querySelector('.region-icon') as HTMLElement).textContent =
    status === 'locked' ? '🔒' : '✨';
  (label.querySelector('strong') as HTMLElement).textContent = gateName(entry.gate);
  (label.querySelector('small') as HTMLElement).textContent = stateText;
}

/** Re-applies gate statuses that changed since the last call (materials + labels). */
export function refreshLevelGates(): void {
  for (const entry of gates) {
    const status = currentGateStatus(entry.gate);
    const stateText = gateStateText(entry.gate.levelId, status);
    if (`${status}|${stateText}` === entry.rendered) continue;
    entry.rendered = `${status}|${stateText}`;
    entry.view.setStatus(status);
    renderGateLabel(entry, status, stateText);
  }
}

/** Builds the gates into the world (once, after the world is built) and sets up the host. */
export function initLevelGates(world: WorldPublicApi & WorldBuildContext): void {
  setUpLevelHost(world);
  for (const gate of visibleLevelGates()) {
    const entry: GateEntry = { gate, view: buildLevelGate(world, gate), rendered: '' };
    gates.push(entry);
    world.registerInteractable({
      id: `gate:${gate.levelId}`,
      position: { x: gate.position[0], z: gate.position[1] },
      radius: GATE_REACH,
      label: () => interactLabel(gate),
      onInteract: () => useGate(gate, world),
    });
  }
  // Chapter 2 scenery at the same build point as the gates (UUID draws after the world's).
  buildExpansionWorld(world);
  refreshLevelGates();
}
