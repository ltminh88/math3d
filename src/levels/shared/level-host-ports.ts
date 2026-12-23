// Browser wiring of the level host: animation frames, canvas resize, and each run's context
// (overlay UI, synth audio, learning services bound to the active profile, input helpers) plus
// its close step (unmount, commit through progress-sync, HUD + announcement).
import { InteractionController } from '../../core/input/interaction-controller';
import { PointerInput } from '../../core/input/pointer-input';
import type { SceneDisposer } from '../../core/scene-disposer';
import { createTouchFrameGate } from '../../core/touch-frame-gate';
import { defineStrings } from '../../i18n/i18n';
import { FLUENCY_ORDER } from '../../learning/curriculum-tables';
import { lastRunItems } from '../../learning/last-run-items';
import { levelPlayKey, type ReplayPayTier } from '../../learning/replay-pay';
import { runStartSeeds } from '../../learning/run-start-seed';
import { planSession } from '../../learning/session-planner';
import { createSessionRecorder, type SessionResult } from '../../learning/session-recorder';
import { equippedOf } from '../../shop/shop-purchase-flow';
import { newId } from '../../store/new-id';
import { gameState } from '../../ui/game-state';
import { refreshHud } from '../../ui/hud';
import { announce } from '../../ui/kit/aria-announcer';
import { commitLevelRun, connectedStore } from '../../ui/progress-sync';
import { openReplayPayGate } from '../../ui/replay-pay-gate';
import { trp } from '../../ui/replay-pay-strings';
import { showToast } from '../../ui/toast-and-persist';
import type { WorldPublicApi } from '../../world/world-public-api';
import type { LevelHostPorts, LevelRun } from './level-host';
import { gateNameOf, tl } from './level-host-strings';
import { firstCompletionBonus, isEnglishLevelId, levelRunToCommit } from './level-run-result';
import { mountLevelRunUi } from './level-run-ui';
import { takeRequestedStage } from './level-stage-override';
import { nextStage } from './level-stages';
import type { LevelDefinition, LevelResult } from './level-types';
import { saveRendererState } from './renderer-state-snapshot';
import { stageProgressFor } from './stage-progress-for';

const byFluency = (tables: readonly number[]): number[] =>
  [...tables].sort((a, b) => FLUENCY_ORDER.indexOf(a) - FLUENCY_ORDER.indexOf(b));

/** Commits the run in the background; a completed run thanks the child with its rewards. */
function commitRun(run: SessionResult, levelId: string, replayTier: ReplayPayTier): void {
  void commitLevelRun(run, firstCompletionBonus(levelId, run)).then((committed) => {
    refreshHud();
    if (committed && levelId in committed.levels) {
      const done =
        committed.coins > 0
          ? tl('levelDone', { xp: committed.xp, coins: committed.coins })
          : trp('levelDoneNoCoins', { xp: committed.xp });
      const note =
        replayTier === 'half' ? trp('note') : replayTier === 'none' ? trp('noCoinsNote') : '';
      showToast(note ? `${done} ${note}` : done);
    }
  });
}

function openLevelRun(
  world: WorldPublicApi,
  definition: LevelDefinition,
  disposer: SceneDisposer,
  exit: (result: LevelResult) => void,
): LevelRun {
  const store = connectedStore();
  if (!store) throw new Error('Game store is not connected');
  const canvas = world.renderer.domElement;
  const sessionNo = store.nextSessionNo();
  const stats = () => store.getSnapshot().factStats;
  // A replay picked in the map panel wins for this one run of THIS level; otherwise the
  // next uncompleted stage (all done → the last stage, so a finished level can still be
  // entered from its gate). A request for another level is dropped, not kept.
  const stage =
    takeRequestedStage(definition.id, definition.stages) ??
    nextStage(stageProgressFor(definition, store.getSnapshot().levelProgress));
  const recorder = createSessionRecorder({
    profileId: store.getSnapshot().profile.id,
    levelId: definition.id,
    sessionNo,
    stage,
    getStat: (key) => stats()[key],
    now: Date.now,
    newId,
    // S5: the English islands pay their per-answer coins in E.
    coinKind: isEnglishLevelId(definition.id) ? 'E' : undefined,
  });
  const ui = mountLevelRunUi(gateNameOf(definition.id), () => exit({ completed: false }));
  const replay = openReplayPayGate(store, levelPlayKey(definition.id, stage));
  if (replay.tier === 'none') showToast(trp('noCoinsStart'));
  let closed = false;
  return {
    context: {
      stage,
      renderer: world.renderer,
      canvas,
      ui: ui.root,
      audio: gameState.audio,
      learning: {
        stats,
        sessionNo,
        runSeed: runStartSeeds.seedFor(
          `${store.getSnapshot().profile.id}:${definition.id}:${stage}:${sessionNo}`,
          sessionNo,
        ),
        lastRun: lastRunItems.begin(
          `${store.getSnapshot().profile.id}:level:${definition.id}:${stage}`,
        ),
        rng: Math.random,
        planSession: (pool, length) =>
          planSession({
            stats: stats(),
            pool,
            tables: byFluency(definition.tables),
            sessionNo,
            rng: Math.random,
            length,
          }),
        record: (outcome) => {
          recorder.recordQuestion(outcome);
          void replay.played();
        },
      },
      input: {
        createInteraction(camera) {
          const pointer = new PointerInput(canvas);
          const interaction = new InteractionController(pointer, camera, document);
          disposer.onDispose(() => {
            interaction.dispose();
            pointer.dispose();
          });
          return interaction;
        },
      },
      defineStrings,
      announce: (message) => announce(message),
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      player: {
        avatar: store.getSnapshot().profile.avatarId === 'girl' ? 'girl' : 'boy',
        // Through equippedOf, never the raw stored map: ownership and
        // anchor are checked there, so the island shows exactly what
        // the village shows.
        wornItemIds: Object.values(
          store.getSnapshot().profile.settings?.equipped
            ? equippedOf(store.getSnapshot()).avatar
            : {},
        ).filter((id): id is string => typeof id === 'string'),
      },
      // Only stage 1 completes a level; a workbook's later stage can come first and pays no bonus.
      firstCompletion: !(
        stage > 1 || (store.getSnapshot().levelProgress[definition.id]?.completedAt ?? 0) > 0
      ),
    },
    close(result) {
      if (closed) return;
      closed = true;
      replay.end();
      ui.unmount();
      const run = levelRunToCommit(recorder, result);
      if (run) commitRun(run, definition.id, replay.tier ?? (replay.half ? 'half' : 'full'));
      announce(tl('backAtGate'));
    },
  };
}

export function createLevelHostPorts(world: WorldPublicApi): LevelHostPorts {
  const touchGate = createTouchFrameGate();
  return {
    touchNeedsFrame: (nowMs) => touchGate.needsFrame(nowMs),
    world,
    renderer: world.renderer,
    saveRendererState: () => saveRendererState(world.renderer),
    requestFrame: (callback) => requestAnimationFrame(callback),
    cancelFrame: (handle) => cancelAnimationFrame(handle),
    watchResize(onResize) {
      const canvas = world.renderer.domElement;
      const report = () => onResize(canvas.clientWidth, canvas.clientHeight);
      report();
      const observer = new ResizeObserver(report);
      observer.observe(canvas.parentElement ?? canvas);
      // A phone turned by half a turn keeps its size, but the notch is on the other side then.
      const sides = document.createElement('i');
      sides.className = 'notch-sides';
      document.body.append(sides);
      observer.observe(sides);
      return () => {
        observer.disconnect();
        sides.remove();
      };
    },
    watchRedraw(onRedraw) {
      const canvas = world.renderer.domElement;
      const onVisible = () => {
        if (document.visibilityState === 'visible') onRedraw();
      };
      document.addEventListener('visibilitychange', onVisible);
      canvas.addEventListener('webglcontextrestored', onRedraw);
      return () => {
        document.removeEventListener('visibilitychange', onVisible);
        canvas.removeEventListener('webglcontextrestored', onRedraw);
      };
    },
    openRun: (definition, disposer, exit) => openLevelRun(world, definition, disposer, exit),
  };
}
