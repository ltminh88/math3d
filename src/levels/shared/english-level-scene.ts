// Shared English level scene (two-modes Phase 1): the lifecycle every
// English book level shares — diorama, the HUD panel framing the run, zoom,
// the run itself, the done card, the test hook, abort-on-exit. The book
// (stages, rounds, stage names) and the level-specific pieces (diorama,
// camera, panel, celebration, strings, test hook) come in through the kit.
// `levels/island/island-scene.ts` is a thin call into it; Phase 3's Look
// level will be another.
import { Scene } from 'three';
import { payUnder } from '../../learning/reward-policy';
import type { EnglishRunResult } from '../../ui/english/english-run';
import { startEnglishRun } from '../../ui/english/english-run';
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

/** R265 (4): whether the panel sits on the side — the 3D scene recedes to
 * its left — rather than docked at the bottom. The old width-ratio check
 * (panel < 60% of the canvas) broke when the asking panel grew to 720 px:
 * on iPad landscape 720 < 1194 × 0.6 = 716.4 is false, so the island was
 * squeezed into the strip above the panel. A panel that starts far enough
 * right leaves a usable 3D strip on its left, whatever its width. */
export function isSidePanel(
  box: { left: number; top: number },
  canvas: { left: number; top: number },
): boolean {
  return box.left > canvas.left + 200 && box.top < canvas.top + 120;
}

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
    const zoomHandle = attachLevelZoom(ctx.canvas, {
      container: ctx.ui,
      onFactor: (factor) => {
        view.setZoomFactor(factor);
        ctx.ui.dataset.zoomFactor = String(factor);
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
      // widgets inside it): shift the view out from under the panel, right
      // side when wide, bottom when narrow.
      const box = panel.panel.getBoundingClientRect();
      const canvas = ctx.canvas.getBoundingClientRect();
      const shown = !panel.panel.hidden;
      const wide = shown && isSidePanel(box, canvas);
      const band = kit.bandTop !== undefined && !wide && size.width <= 760 && size.height > 520;
      view.setArea({
        ...size,
        coverRight: wide ? canvas.right - box.left + 8 : 0,
        coverBottom: band
          ? size.height - (kit.bandTop as number) + 8
          : shown && !wide
            ? canvas.bottom - box.top + 8
            : 0,
        // The top bar (leave, zoom, guide chip) owns the first 64 px.
        coverTop: band ? 64 : 0,
      });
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
      // However the run went, the child walks the rest of the way to the goal
      // while the done card shows (a run left early never reaches here).
      if (run.completed) player?.finish();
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
