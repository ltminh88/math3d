// Test builds only (`vite build --mode test`): `window.__game` lets e2e specs seed progress,
// teleport the player and read the store and gate states. Imported behind
// `import.meta.env.MODE === 'test'`, so production bundles never contain it.
import { Vector3 } from 'three';
import { LEVEL_GATES } from '../../config/level-gate-config';
import type { FactKey } from '../../learning/fact-key';
import type { DeltaFact } from '../../learning/learning-types';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { itemForSkill } from '../../practice/item-for-skill';
import { wordsForSkill } from '../../practice/words-for-skill';
import { newId } from '../../store/new-id';
import type { GameSnapshot } from '../../store/progress-repository';
import { progressViewFromSnapshot } from '../../store/store-to-save-v1';
import type { IslandTestHook } from '../../ui/english/english-test-hook';
import { createIslandTestHook } from '../../ui/english/english-test-hook';
import { gameState, getWorld } from '../../ui/game-state';
import { createStepCard } from '../../ui/kit/step-card';
import { connectedStore, flushProgress } from '../../ui/progress-sync';
import { renderProgress } from '../../ui/render-progress';
import { openStickerBook, pendingEarningLines } from '../../ui/sticker-book';
import { enterHomeLevel } from './level-entry';
import { gateFrontPoint } from './level-gate-builder';
import {
  currentGateStatus,
  enterLevelFromMap,
  isLevelRunning,
  refreshLevelGates,
} from './level-gates';
import type { EnterOutcome } from './level-host';
import type { GateStatus } from './level-progression';
import { type PlannedStep, plannedSteps } from './planned-steps';
import { type OpenedPracticeItem, openPracticeItem } from './practice-item-test-hook';
import { mountScenePicture } from './test-scene-picture-hook';
import { type SeedProgress, seedProgress } from './test-seed-progress';
import { visibleLevelGates } from './visible-level-gates';

/** Per key: the Leitner box to reach (and optionally the counters). */
export type SeedFactStats = Record<FactKey, { box: number; attempts?: number; correct?: number }>;

export type { PlannedStep };

export interface TestGameHook {
  /** Commits stats for × / : facts and `sk:` skills (e.g. box 3+ to reach higher tiers). */
  seedFactStats(stats: SeedFactStats): Promise<void>;
  /** Commits stage stars for one level (stage 1's stars also set the level's stars). */
  seedStageProgress(levelId: string, stageStars: readonly number[]): Promise<void>;
  /** Shows a step card for a seeded item (any family, via the shared dispatcher) over the page; returns the right answers. */
  mountStepCard(skillId: string, seed: number, tier: SkillTier): PlannedStep[];
  /** Opens the practice dialog on one seeded question, as a lesson shows it. */
  openPracticeItem(skillId: string, seed: number, tier: SkillTier): OpenedPracticeItem;
  /** Draws a skill item's scene picture into the open dialog's `.daily-scene`; returns its kind. */
  mountScenePicture(skillId: string, seed: number, tier: SkillTier): string | null;
  /** Commits `seed` to the store and re-renders the world/HUD from it. */
  seedProgress(seed: SeedProgress): Promise<void>;
  /** Places the player at (x, z), clearing any walk target. */
  teleport(x: number, z: number): void;
  /** Projects a ground point to canvas CSS pixels (for tap-to-move specs). */
  point(x: number, z: number): { x: number; y: number; visible: boolean };
  /** Ends the camera glide at once (it is counted in frames, so it crawls on a slow renderer). */
  settleCamera(): void;
  /** Places the player in front of a level gate (where its interact prompt shows). */
  teleportToGate(levelId: string): void;
  gateStatus(levelId: string): GateStatus | undefined;
  levelRunning(): boolean;
  /**
   * Enters a level through the map path, which does not check the gate (the
   * map panel and the English home enter levels this way). Test builds only:
   * specs use it for levels whose gate is coming-soon, e.g. Look while its
   * book is empty — the gate and the map both refuse entry there.
   */
  enterLevel(levelId: string): Promise<EnterOutcome>;
  /** Enters a stage of a level without a gate, as the page of the child it is for does. */
  enterHomeLevel(levelId: string, stage: number): Promise<EnterOutcome>;
  snapshot(): GameSnapshot | undefined;
  /** `renderer.info.memory` (leak checks). */
  memory(): { geometries: number; textures: number };
  /** Opens the sticker book dialog (test entry until the quest-card button lands). */
  openStickerBook(): void;
  /** Earning lines collected since boot (not yet shown in the guide dialog). */
  pendingEarningLines(): string[];
  /** English Island test entry: start a run and read the current answer. */
  island: IslandTestHook;
}

declare global {
  interface Window {
    __game?: TestGameHook;
  }
}

async function seedStageProgress(levelId: string, stageStars: readonly number[]): Promise<void> {
  const store = connectedStore();
  if (!store) throw new Error('store not connected');
  await flushProgress();
  await store.commitSession({
    batchId: newId(),
    profileId: store.getSnapshot().profile.id,
    clientTs: Date.now(),
    v: 1,
    facts: {},
    levels: { [levelId]: { stars: stageStars[0] ?? 0, bestScore: 0, stageStars } },
    xp: 0,
    coins: 0,
  });
  gameState.progress = progressViewFromSnapshot(store.getSnapshot());
  renderProgress();
  refreshLevelGates();
}

async function seedFactStats(stats: SeedFactStats): Promise<void> {
  const store = connectedStore();
  if (!store) throw new Error('store not connected');
  await flushProgress();
  const facts: Record<FactKey, DeltaFact> = {};
  for (const [key, s] of Object.entries(stats)) {
    const a = s.attempts ?? 1;
    facts[key] = { a, c: s.correct ?? a, ms: 1000 * a, box: s.box, seenAt: Date.now() };
  }
  await store.commitSession({
    batchId: newId(),
    profileId: store.getSnapshot().profile.id,
    clientTs: Date.now(),
    v: 1,
    facts,
    levels: {},
    xp: 0,
    coins: 0,
  });
}

function mountStepCard(skillId: string, seed: number, tier: SkillTier): PlannedStep[] {
  const item = itemForSkill(skillId, mulberry32(seed), tier);
  document.getElementById('test-step-card')?.remove();
  const host = document.createElement('div');
  host.id = 'test-step-card';
  host.style.cssText =
    'position:fixed;inset:0;z-index:10000;overflow:auto;padding:16px;background:#fff;color:#222';
  // Labels render through the item's own family (measurement renders lenQty
  // with its unit; the reasoning table would return the raw key instead) —
  // the same rule as the lesson/daily hooks. The fixture id has no family,
  // so it falls back to reasoning, which its verbatim keys need. The card
  // itself gets the same renderer, so the buttons carry the labels the hook
  // returns.
  const render = wordsForSkill(skillId);
  const card = createStepCard(item, {
    render,
    onComplete: () => card.element.setAttribute('data-complete', 'true'),
  });
  host.appendChild(card.element);
  document.body.appendChild(host);
  return plannedSteps(item, render);
}

function teleport(x: number, z: number): void {
  const world = getWorld();
  world.clearInput();
  world.player.position.set(x, 0, z);
}

export function installTestDebugHook(): void {
  window.__game = {
    seedProgress,
    seedFactStats,
    seedStageProgress,
    mountStepCard,
    openPracticeItem,
    mountScenePicture,
    teleport,
    point(x, z) {
      const projected = getWorld().project(new Vector3(x, 0, z));
      return { x: projected.x, y: projected.y, visible: projected.visible };
    },
    settleCamera: () => getWorld().snapCamera(),
    teleportToGate(levelId) {
      const gate = visibleLevelGates().find((g) => g.levelId === levelId);
      if (!gate) throw new Error(`no gate for ${levelId}`);
      const { x, z } = gateFrontPoint(gate);
      teleport(x, z);
    },
    gateStatus(levelId) {
      const gate = LEVEL_GATES.find((g) => g.levelId === levelId);
      return gate ? currentGateStatus(gate) : undefined;
    },
    levelRunning: isLevelRunning,
    enterLevel: (levelId) => enterLevelFromMap(levelId),
    enterHomeLevel,
    snapshot: () => connectedStore()?.getSnapshot(),
    memory: () => ({ ...getWorld().renderer.info.memory }),
    openStickerBook,
    pendingEarningLines,
    island: createIslandTestHook(),
  };
}
