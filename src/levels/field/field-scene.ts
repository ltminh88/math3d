// Field level scene (own chunk): stage + diorama + planting grid + HUD wired to the round game.
// Keyboard (WCAG 2.5.7 alternative to dragging): arrows move the cell focus, Enter plants,
// R turns the plot, H asks for a hint, 1-4 + Enter pick equations. Listens on `document` with the
// level disposer's signal, in the capture phase so planting keys never reach the 3D tap layer.
import { Box3, Vector3 } from 'three';
import { drawOnlyChanges } from '../shared/draw-only-changes';
import type { LevelContext, LevelSession } from '../shared/level-types';
import { attachLevelZoom } from '../shared/level-zoom';
import '../shared/level-zoom.css';
import { buildFieldDiorama } from './field-diorama-builder';
import { createFieldGame, type FieldGame } from './field-game';
import { createFieldHud } from './field-hud';
import { createMaterialCache } from './field-materials';
import { createPlantingInput } from './field-planting-input';
import { createProjectedLabels } from './field-projected-labels';
import { createFieldStage, plotBox } from './field-stage';
import { tf } from './field-strings';
import { installFieldTestHook } from './field-test-hook';
import { measureFieldViewport } from './field-viewport';
import { isPlanted, moveFocus } from './planting-grid';
import { CELL, createGridView } from './planting-grid-view';

/**
 * Framing half-sizes [x, z] of the plot. While planting (the plot cannot turn) it is framed as it
 * lies, so the cells are as big as the screen allows; once it may turn, by its larger side both
 * ways, so a turn never moves the camera.
 */
function plotFraming(phase: string, rows: number, cols: number): [number, number] {
  const half = (n: number) => Math.max(1.5, (n * CELL) / 2);
  if (phase === 'planting') return [half(cols), half(rows)];
  const side = Math.max(2.4, half(Math.max(rows, cols)));
  return [side, side];
}
/** Every restored patch of the meadow (field-diorama-builder's PATCHES with their tufts). */
const CELEBRATION_BOX = new Box3(new Vector3(-11, 0, -9.5), new Vector3(11, 1, 3));
/** Test builds: the last level frame's draw calls and the run's maximum on `.level-layer`. */
const TRACK_DRAW_CALLS = import.meta.env.MODE === 'test';

function handleKey(event: KeyboardEvent, game: FieldGame, ctx: LevelContext): void {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const onButton = document.activeElement instanceof HTMLButtonElement;
  const key = event.key;
  const consume = () => event.preventDefault();
  const { phase, grid, focus: current } = game.status();
  if (key === 'r' || key === 'R') {
    void game.rotate();
    consume();
  } else if (key === 'h' || key === 'H') {
    game.hint();
    consume();
  } else if (phase === 'planting') {
    if (key.startsWith('Arrow')) {
      const focus = moveFocus(grid, current, key);
      game.setFocus(focus);
      const state = tf(isPlanted(grid, focus.row, focus.col) ? 'cellDone' : 'cellEmpty');
      ctx.announce(tf('cellFocus', { row: focus.row + 1, col: focus.col + 1, state }));
      consume();
    } else if ((key === 'Enter' || key === ' ') && current && !onButton) {
      game.plantCell(current.row, current.col);
      consume();
    }
  } else if (phase === 'answer' && !(key === 'Enter' && onButton) && game.widgetKey(key)) {
    consume();
  }
}

export function start(ctx: LevelContext): LevelSession {
  const material = createMaterialCache();
  const lowPower = Math.min(window.innerWidth, window.innerHeight) < 600;
  const stage = createFieldStage(lowPower);
  const diorama = buildFieldDiorama(material, ctx.stage);
  const view = createGridView(material, ctx.reducedMotion);
  stage.scene.add(diorama.group, view.group);
  const interaction = ctx.input.createInteraction(stage.camera);
  /** The canvas, where the panel under the plot begins on it, and the framed half-sizes. */
  const { clientWidth: width, clientHeight: height } = ctx.canvas;
  const size = { width, height, floor: height, x: 0, z: 0 };
  const placeLabels = () => labels.place(stage.camera, size.width, size.height, size.floor);
  // Phase 25b: pinch + wheel + +/− buttons zoom the camera around the fitted distance.
  // A pinch that starts mid-drag cancels the drag, so it can never plant by accident.
  const zoomHandle = attachLevelZoom(ctx.canvas, {
    container: ctx.ui,
    onFactor: (factor) => {
      stage.setZoomFactor(factor);
      placeLabels();
      ctx.ui.dataset.zoomFactor = String(factor);
    },
    onPinchStart: () => interaction.cancelDrag(),
    zoomInLabel: tf('zoomIn'),
    zoomOutLabel: tf('zoomOut'),
  });
  const zoom = zoomHandle.zoom;
  ctx.ui.dataset.zoomFactor = '1';
  let game: FieldGame | undefined;
  const hud = createFieldHud(ctx.ui, {
    rotate: () => void game?.rotate(),
    hint: () => game?.hint(),
  });
  const labels = createProjectedLabels(hud.root);
  const planting = createPlantingInput(interaction, view, view.basket, {
    plantCell: (row, col) => game?.plantCell(row, col),
    plantRow: (row) => game?.plantRow(row),
  });
  const fieldGame = createFieldGame({ ctx, view, hud, labels, diorama, planting });
  game = fieldGame;
  const frame = (width: number, height: number) => {
    size.width = width;
    size.height = height;
    const viewport = measureFieldViewport(ctx.canvas, hud, width, height);
    size.floor = height - viewport.bottom;
    if (size.x < 0) stage.fit(viewport, CELEBRATION_BOX, false);
    else stage.fit(viewport, plotBox(size.x, size.z), true);
    placeLabels();
  };
  // The HUD grows and shrinks (pad, hints, speech length): frame the plot in what it leaves free.
  const hudResize = new ResizeObserver(() => frame(size.width, size.height));
  hudResize.observe(hud.speech);
  hudResize.observe(hud.panel);
  ctx.disposer.onDispose(() => hudResize.disconnect());
  fieldGame.start();
  document.addEventListener('keydown', (e) => handleKey(e, fieldGame, ctx), {
    capture: true,
    signal: ctx.disposer.signal,
  });
  if (import.meta.env.MODE === 'test') {
    ctx.disposer.onDispose(installFieldTestHook(fieldGame, view, stage.camera, ctx.canvas));
  }
  let wasAnimating = false;
  let frames = 0;
  let maxCalls = 0;
  return {
    scene: stage.scene,
    camera: stage.camera,
    wantsRender: drawOnlyChanges(stage.scene, stage.camera),
    update(dt) {
      const { grid, phase } = fieldGame.status();
      // -1: the celebration frames the whole meadow instead of a plot.
      const [x, z] = phase === 'done' ? [-1, -1] : plotFraming(phase, grid.rows, grid.cols);
      if (x !== size.x || z !== size.z) {
        // A new plot or phase: reframe (turning the plot keeps the framing, so no camera jump).
        Object.assign(size, { x, z });
        zoom.reset();
        frame(size.width, size.height);
      }
      view.update(dt);
      diorama.update(dt);
      if (wasAnimating && !view.animating) placeLabels();
      wasAnimating = view.animating;
      frames += 1;
      if (TRACK_DRAW_CALLS && frames > 2) {
        // The previous frame's level render (the host renders after update).
        const calls = ctx.renderer.info.render.calls;
        maxCalls = Math.max(maxCalls, calls);
        Object.assign(ctx.ui.dataset, { drawCalls: calls, maxDrawCalls: maxCalls });
      }
    },
    resize: frame,
    dispose() {
      zoomHandle.dispose();
      fieldGame.dispose();
      stage.dispose();
      hud.root.remove();
    },
  };
}
