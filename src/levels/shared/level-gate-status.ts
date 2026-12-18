// What a level gate says about itself: its name, whether it is locked,
// open, completed or not shipped yet, the short state line for its label
// and the map, the interact-button text, and the toast that explains a
// locked gate. Building the gates, entering levels and refreshing the
// labels stay in level-gates.ts, which re-exports the names callers use.

import { LEVEL_GATES, type LevelGate } from '../../config/level-gate-config';
import { BRIDGE_SEGMENTS } from '../../config/world-constants';
import { ENGLISH_BOOKS, englishBookHasWords } from '../../english/english-books';
import { tc } from '../../i18n/common-strings';
import { gameState } from '../../ui/game-state';
import { connectedStore } from '../../ui/progress-sync';
import { gateNameOf, tl } from './level-host-strings';
import { type GateStatus, gateStatus, progressionState } from './level-progression';
import { levelDefinition } from './level-registry';
import { gateStageSuffix } from './stage-entry-block';

type Requirement = Exclude<LevelGate['requires'], null | 'bridge'>;

/** Locked label line and toast for a gate that waits on a completed level. */
const LEVEL_LOCK_KEYS = {
  field: ['lockReasonField', 'lockedField'],
  forest: ['lockReasonForest', 'lockedForest'],
  city: ['lockReasonCity', 'lockedCity'],
  tower: ['lockReasonTower', 'lockedTower'],
  garden: ['lockReasonGarden', 'lockedGarden'],
  valley: ['lockReasonValley', 'lockedValley'],
  workshop: ['lockReasonWorkshop', 'lockedWorkshop'],
  cave: ['lockReasonCave', 'lockedCave'],
} as const satisfies Record<Requirement, readonly Parameters<typeof tl>[0][]>;

export const gateName = (gate: LevelGate): string => gateNameOf(gate.levelId);

const starsText = (stars: number): string => '★'.repeat(stars) + '☆'.repeat(3 - stars);

/** Why a locked gate is closed: the bridge quest, or the level its gate requires. */
function lockReason(levelId: string): string {
  const requires = LEVEL_GATES.find((g) => g.levelId === levelId)?.requires;
  if (!requires || requires === 'bridge') return tl('lockReasonBridge');
  return tl(LEVEL_LOCK_KEYS[requires][0]);
}

/** Short state line for the gate label and the map detail. */
export function gateStateText(levelId: string, status: GateStatus): string {
  if (status === 'locked') return lockReason(levelId);
  if (status === 'coming-soon') return tl('comingSoon');
  if (status === 'open') return withStageLine(levelId, tl('stateOpen'));
  const stars = connectedStore()?.getSnapshot().levelProgress[levelId]?.stars ?? 0;
  return withStageLine(levelId, tl('stateCompleted', { stars: starsText(stars) }));
}

/**
 * Appends "Chặng {next}/{stages}" for a level with more than one stage, or the lock hint when
 * no stage is open (gateStageSuffix). A one-stage level shows nothing extra.
 */
function withStageLine(levelId: string, base: string): string {
  const definition = levelDefinition(levelId);
  if (!definition) return base;
  const suffix = gateStageSuffix(definition, connectedStore()?.getSnapshot().levelProgress ?? {});
  return suffix ? `${base} · ${suffix}` : base;
}

/** Current status of `gate` (bridge from the progress view, levels from the store). */
export function currentGateStatus(gate: LevelGate): GateStatus {
  const levels = connectedStore()?.getSnapshot().levelProgress ?? {};
  const state = progressionState(gameState.progress.questComplete, levels);
  return gateStatus(gate, state, levelReady(gate.levelId));
}

/**
 * A level is ready when its folder ships — and, for Look and its workbook, when the book has
 * words: an empty book says "Sắp ra mắt" and opens by itself once content lands.
 */
function levelReady(levelId: string): boolean {
  if (levelDefinition(levelId) === undefined) return false;
  if (levelId === 'look' || levelId === 'look-wb' || levelId === 'look-ex')
    return englishBookHasWords(ENGLISH_BOOKS[levelId]);
  return true;
}

/** Interact-button text: what pressing E will do at this gate. */
export function interactLabel(gate: LevelGate): string {
  const status = currentGateStatus(gate);
  if (status === 'locked') return `${gateName(gate)} 🔒 · ${lockReason(gate.levelId)}`;
  if (status === 'coming-soon') return `${gateName(gate)} · ${tl('comingSoon')}`;
  return tl('enter', { gate: gateName(gate) });
}

export function lockedToast(gate: LevelGate): string {
  if (gate.requires && gate.requires !== 'bridge') return tl(LEVEL_LOCK_KEYS[gate.requires][1]);
  return gameState.progress.bridge === BRIDGE_SEGMENTS
    ? tl('lockedBridgeCross')
    : tl('lockedBridge', { guide: tc('guideName') });
}
