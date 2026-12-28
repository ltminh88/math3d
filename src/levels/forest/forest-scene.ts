// Forest level scene (own chunk): builds the clearing, the friends, fruit and HUD, wires the
// shared input facade (drag + tap-select + keyboard) and the number pad to the round controller.
import { Scene } from 'three';
import { drawOnlyChanges } from '../shared/draw-only-changes';
import { LEVEL_COMPLETE_BONUS } from '../shared/level-run-result';
import type { LevelContext, LevelModule, LevelSession } from '../shared/level-types';
import { attachLevelZoom } from '../shared/level-zoom';
import '../shared/level-zoom.css';
import { createAnimalMaterial } from './animal-friend-factory';
import { FactFamilyCard } from './fact-family-card';
import { ForestCamera } from './forest-camera';
import { showForestCelebration } from './forest-celebration';
import { ForestCountLabels } from './forest-count-labels';
import { buildForestDiorama } from './forest-diorama-builder';
import { frameForest } from './forest-framing';
import { FRUIT_Y } from './forest-layout';
import { ForestPanel } from './forest-panel';
import { startForestReasoningRound } from './forest-remainder-round';
import { ForestRoundController } from './forest-round-controller';
import { ForestRoundFlow } from './forest-round-flow';
import { createRunTally } from './forest-run-tally';
import { planForestRun } from './forest-stage-plan';
import { forestStrings } from './forest-strings';
import { moveFruitByHand } from './forest-table-input';
import { ForestTableView } from './forest-table-view';
import { installForestTestHook } from './forest-test-hook';
import './forest-hud-and-answer-panel.css';
import './forest-labels-celebration-responsive.css';
import './forest-phone-landscape.css';

const TEST_BUILD = import.meta.env.MODE === 'test';

function start(ctx: LevelContext): LevelSession {
  const ts = forestStrings(ctx.defineStrings);
  const scene = new Scene();
  scene.name = 'forest';
  const { root, sun } = buildForestDiorama(scene);
  const table = new ForestTableView(root, createAnimalMaterial(), ts, ctx.reducedMotion, ctx.stage);
  const view = new ForestCamera();
  const labels = new ForestCountLabels(ctx.ui);
  const forestRun = planForestRun(ctx.learning, ctx.definition, ctx.stage);
  const tally = createRunTally();
  const flow = new ForestRoundFlow(forestRun.rounds, () => performance.now(), forestRun.total);
  const controller: { current?: ForestRoundController } = {};
  const run = (fn: (c: ForestRoundController) => void) => () => {
    if (controller.current) fn(controller.current);
  };
  // Created before the number pad: both listen on document, and the 3D keyboard layer must see
  // Enter first (it leaves Enter to the pad unless a fruit or friend has 3D focus).
  const interaction = ctx.input.createInteraction(view.camera);
  interaction.setPlaneY(FRUIT_Y);
  // Phase 25a: pinch + wheel + +/− buttons zoom the camera around the auto-fit distance.
  // A pinch that starts mid-drag cancels the drag, so it can never drop an answer.
  const zoomHandle = attachLevelZoom(ctx.canvas, {
    container: ctx.ui,
    onFactor: (factor) => {
      view.setZoomFactor(factor);
      labels.place(view.camera);
      ctx.ui.dataset.zoomFactor = String(factor);
    },
    onPinchStart: () => interaction.cancelDrag(),
    zoomInLabel: ts('zoomIn'),
    zoomOutLabel: ts('zoomOut'),
  });
  const zoom = zoomHandle.zoom;
  ctx.ui.dataset.zoomFactor = '1';
  const panel = new ForestPanel(ctx.ui, ts, {
    onDeal: run((c) => c.deal()),
    onCheck: run((c) => c.check()),
    onHint: run((c) => c.hint()),
    onNext: run((c) => c.next()),
    onSubmit: (value) => controller.current?.submit(value),
    onDigits: (digits) => card.showDigits(digits),
  });
  const card = new FactFamilyCard(panel.question, ts);
  let reasoned = false;
  const framing = frameForest(ctx, panel, view, labels);

  const c = new ForestRoundController(
    ctx,
    ts,
    flow,
    panel,
    card,
    table,
    labels,
    {
      onTableChanged(snap) {
        if (snap) {
          zoom.reset();
          interaction.forgetChoice();
        }
        const active = c.interactive;
        interaction.setPickables(active ? table.props.pickables() : []);
        interaction.setZones(active ? table.zones(c.sharing) : []);
        labels.set(c.round?.kind === 'family' ? [] : table.labels(c.sharing));
        if (snap) {
          view.setExtent(table.halfWidth);
          framing.frame();
        }
      },
      onLevelDone(earned) {
        interaction.setPickables([]);
        interaction.setZones([]);
        labels.set([]);
        const { reasoning } = forestRun;
        if (reasoning && !reasoned) {
          // The last round: the remainder puzzle (or the word problem in stage 4), then this
          // celebration.
          reasoned = true;
          startForestReasoningRound(
            ctx,
            ts,
            panel,
            { ...forestRun, reasoning },
            earned,
            () => this.onLevelDone(earned),
            tally,
            ctx.stage,
          );
          framing.frame();
          return;
        }
        ctx.finished?.();
        panel.hide();
        panel.say(ts('doneTitle'));
        table.celebrate();
        ctx.audio.celebrate();
        ctx.announce(ts('doneTitle'));
        const bonus = ctx.firstCompletion ? LEVEL_COMPLETE_BONUS : null;
        const stageLine = ts('stageLine', {
          n: ctx.stage,
          m: ctx.definition.stages,
          stars: tally.stars(),
        });
        showForestCelebration(
          ctx.ui,
          ts,
          earned,
          () => ctx.exit({ completed: true }),
          bonus,
          stageLine,
        );
        framing.frame();
      },
    },
    tally,
  );
  controller.current = c;

  interaction.events.on((event) => moveFruitByHand(event, table, c));
  if (TEST_BUILD) {
    const hook = installForestTestHook(table, view.camera, ctx.canvas);
    ctx.disposer.onDispose(hook);
  }

  c.startRound();
  panel.say(ts('intro'));
  ctx.announce(ts('intro'));
  let frames = 0;
  let maxCalls = 0;

  return {
    scene,
    camera: view.camera,
    wantsRender: drawOnlyChanges(scene, view.camera),
    update(dt, time) {
      c.update(dt);
      table.update(dt, time);
      frames += 1;
      if (TEST_BUILD && frames > 2) {
        // The previous frame's level render (the host renders after update).
        const calls = ctx.renderer.info.render.calls;
        maxCalls = Math.max(maxCalls, calls);
        Object.assign(ctx.ui.dataset, { drawCalls: calls, maxDrawCalls: maxCalls });
      }
    },
    resize: framing.resize,
    dispose() {
      zoomHandle.dispose();
      sun.shadow.dispose();
      panel.destroy();
      labels.root.remove();
    },
  };
}

const forestModule: LevelModule = { start };
export default forestModule;
export { start };
