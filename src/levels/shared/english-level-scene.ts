// Shared English level scene: the lifecycle every English book level
// shares — diorama, panel, zoom, run, done card, test hook, abort-on-exit.
// Book and level-specific pieces come in through the kit.
import { Scene } from 'three';
import { payUnder } from '../../learning/reward-policy';
import type { EnglishRunResult } from '../../ui/english/english-run';
import { startEnglishRun } from '../../ui/english/english-run';
import { bandMediaQuery, englishSceneWantsRender, levelFraming } from './english-level-framing';
import type { EnglishLevelKit, EnglishLevelStrings } from './english-level-kit';
import { createLevelPlayer } from './level-player';
import { LEVEL_COMPLETE_BONUS } from './level-run-result';
import type { LevelContext, LevelModule, LevelSession } from './level-types';
import { attachLevelZoom } from './level-zoom';
import './level-zoom.css';

export type {
  EnglishLevelKit,
  EnglishLevelPanel,
  EnglishLevelStrings,
  EnglishLevelTestState,
  EnglishLevelView,
} from './english-level-kit';

const TRACK_DRAW_CALLS = import.meta.env.MODE === 'test';

export { isSidePanel } from './english-level-framing';

export function createEnglishLevelScene<S extends EnglishLevelStrings>(
  kit: EnglishLevelKit<S>,
): LevelModule {
  function start(ctx: LevelContext): LevelSession {
    const strings = kit.strings(ctx.defineStrings);
    const scene = new Scene();
    scene.name = kit.sceneName;
    kit.buildDiorama(scene);
    const player =
      kit.playerWalk && ctx.player
        ? createLevelPlayer(scene, ctx.player, kit.playerWalk, ctx.reducedMotion)
        : null;
    const view = kit.createView();
    // Phase 25b: pinch + wheel + +/− buttons zoom the camera around the
    // auto-fit distance.
    let zoomedAt = -Infinity;
    const zoomHandle = attachLevelZoom(ctx.canvas, {
      container: ctx.ui,
      onFactor: (factor) => {
        view.setZoomFactor(factor);
        ctx.ui.dataset.zoomFactor = String(factor);
        zoomedAt = performance.now();
      },
      zoomInLabel: strings.zoomIn,
      zoomOutLabel: strings.zoomOut,
    });
    ctx.ui.dataset.zoomFactor = '1';
    const panel = kit.createPanel(ctx.ui, strings);
    panel.layoutChanged = () => frame();
    panel.showStage(
      ctx.stage,
      kit.book.stageNames[ctx.stage - 1] ?? kit.book.stageNames[0] ?? '',
      ctx.definition.stages,
    );
    panel.say(strings.intro(kit.book.roundsFor(ctx.stage)));
    ctx.announce(strings.intro(kit.book.roundsFor(ctx.stage)));
    let size = { width: 1, height: 1 };

    const frame = (): void => {
      // The panel frames the run (and the done card, which replaces the
      // widgets inside it): shift the view out from under the panel.
      view.setArea(
        levelFraming({
          size,
          panelBox: panel.panel.getBoundingClientRect(),
          canvasBox: ctx.canvas.getBoundingClientRect(),
          panelShown: !panel.panel.hidden,
          bandTop: kit.band?.top,
          bandActive:
            kit.band !== undefined && window.matchMedia(bandMediaQuery(kit.band.minHeight)).matches,
        }),
      );
    };

    // The run's result, for the test hook and the done card; the run may
    // still be going when the child leaves through the host button — then
    // the card is never shown.
    let result: EnglishRunResult | null = null;
    let stars = 0;
    let disposed = false;
    if (import.meta.env.MODE === 'test' && kit.installTestHook) {
      ctx.disposer.onDispose(
        kit.installTestHook(() => ({
          stage: ctx.stage,
          total: kit.book.roundsFor(ctx.stage),
          done: result !== null,
          result,
          stars,
          player: player?.state() ?? null,
        })),
      );
    }

    // R73: abort the run when the level exits mid-run — without this the
    // engine's promise dangles (its round waiter never resolves, the
    // speaker is never disposed, the live state stays mid-run). The promise
    // resolves `{completed: false}`; the `.then` below still returns early
    // on `disposed`, so no done card shows.
    const runAbort = new AbortController();
    const showDone = (run: EnglishRunResult): void => {
      if (disposed) return;
      result = run;
      // A completed run walks the rest of the way to the goal while the
      // done card shows; an uncompleted one stays at the stop she earned
      // (a run left early never reaches here).
      player?.finish(run.completed);
      stars = kit.starsForResult(run);
      // There is nothing left to zoom once the run is done — dispose the
      // zoom group now (its "Về cổng" button would sit under it).
      zoomHandle.dispose();
      const bonus =
        run.completed && ctx.firstCompletion && run.bonusPolicy !== 'praise-only'
          ? payUnder(run.bonusPolicy, LEVEL_COMPLETE_BONUS)
          : null;
      const exit = () => ctx.exit({ completed: run.completed });
      const stageLine = strings.stageLine(ctx.stage, ctx.definition.stages, stars);
      // R255: the run is over — the done card gets the old (small) panel back.
      panel.panel.classList.remove('english-panel--asking');
      panel.runRoot.replaceChildren();
      kit.showCelebration(panel.runRoot, strings, run, stars, exit, bonus, stageLine);
      frame();
    };
    // R255: while a question is showing, the panel grows to nearly the full
    // height (below the top bar) and wider on desktop/iPad landscape, so
    // every kind fits without scrolling inside the frame; the 3D scene
    // recedes behind it (frame() re-reads the live box on resize/done).
    // The class comes off in showDone, so the done card gets the old panel.
    panel.panel.classList.add('english-panel--asking');
    void startEnglishRun({
      book: kit.book,
      stage: ctx.stage,
      legacyStages: ctx.definition.legacyStages,
      ui: panel.runRoot,
      learning: ctx.learning,
      signal: runAbort.signal,
      onCorrect: (k, n) => player?.correct(k, n),
      onRound: (round, kind) => {
        panel.onRound?.(round, kind);
        frame();
      },
    })
      .then(showDone)
      .catch((error: unknown) => {
        // R157 backstop: `startEnglishRun` guards the rounds themselves, but
        // a setup failure (planner, shell) would otherwise reject unhandled
        // and hang the level — show the empty done card instead and keep the
        // error in the log.
        console.error('[english-level-scene] run failed', error);
        showDone({ completed: false, roundsPlayed: 0, correctCount: 0 });
      });

    let frames = 0;
    let maxCalls = 0;

    return {
      scene,
      camera: view.camera,
      update(dt, _time) {
        view.update();
        player?.update(dt);
        frames += 1;
        if (TRACK_DRAW_CALLS && frames > 2) {
          // The previous frame's level render (the host renders after update).
          const calls = ctx.renderer.info.render.calls;
          maxCalls = Math.max(maxCalls, calls);
          Object.assign(ctx.ui.dataset, { drawCalls: calls, maxDrawCalls: maxCalls });
        }
      },
      wantsRender: () =>
        englishSceneWantsRender({
          panelBox: panel.panel.getBoundingClientRect(),
          canvasBox: ctx.canvas.getBoundingClientRect(),
          panelHidden: panel.panel.hidden === true,
          done: result !== null,
          walking: player?.state().walking ?? false,
          zoomedRecently: performance.now() - zoomedAt < 1000,
        }),
      resize(width, height) {
        size = { width, height };
        frame();
      },
      dispose() {
        disposed = true;
        runAbort.abort();
        zoomHandle.dispose();
        panel.destroy();
      },
    };
  }

  return { start };
}
