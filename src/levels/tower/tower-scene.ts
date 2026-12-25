// Tower level scene (own chunk): builds the tower, the floor lights and fallen stones, the HUD,
// plans the seven floors (weak facts first, × and :) and wires answers, keys, the climbing camera
// and the celebration at the beacon.
import { Scene } from 'three';
import { LEVEL_COMPLETE_BONUS } from '../shared/level-run-result';
import type { LevelContext, LevelModule, LevelSession } from '../shared/level-types';
import { attachLevelZoom } from '../shared/level-zoom';
import '../shared/level-zoom.css';
import { showTowerCelebration } from './tower-celebration';
import { TowerClimbCamera } from './tower-climb-camera';
import { buildTowerDiorama } from './tower-diorama-builder';
import { startTowerReasoningFloor } from './tower-expression-floor';
import { TowerFloorView } from './tower-floor-view';
import { listenTowerKeys } from './tower-keyboard';
import { FLOOR_COUNT } from './tower-layout';
import { TowerPanel } from './tower-panel';
import { TowerQuestionCard } from './tower-question-card';
import { TowerRoundController } from './tower-round-controller';
import { TowerRoundFlow } from './tower-round-flow';
import { planTowerRun } from './tower-stage-plan';
import { towerStrings } from './tower-strings';
import { installTowerTestHook } from './tower-test-hook';
import './tower-hud-and-answer-panel.css';
import './tower-celebration-and-responsive.css';

const TRACK_DRAW_CALLS = import.meta.env.MODE === 'test';

function start(ctx: LevelContext): LevelSession {
  const ts = towerStrings(ctx.defineStrings);
  const scene = new Scene();
  scene.name = 'tower';
  const { sun } = buildTowerDiorama(scene, ctx.stage);
  const floors = new TowerFloorView(scene, ctx.reducedMotion);
  const climb = new TowerClimbCamera(ctx.reducedMotion);
  // Phase 25b: pinch + wheel + +/− buttons zoom the camera around the auto-fit distance.
  // The tower has no drag input, so there is nothing for a pinch to cancel.
  const zoomHandle = attachLevelZoom(ctx.canvas, {
    container: ctx.ui,
    onFactor: (factor) => {
      climb.setZoomFactor(factor);
      ctx.ui.dataset.zoomFactor = String(factor);
    },
    zoomInLabel: ts('zoomIn'),
    zoomOutLabel: ts('zoomOut'),
  });
  const zoom = zoomHandle.zoom;
  ctx.ui.dataset.zoomFactor = '1';
  const towerRun = planTowerRun(ctx.learning, ctx.definition, ctx.stage);
  const flow = new TowerRoundFlow(towerRun.questions, () => performance.now(), towerRun.total);
  let reasoned = false;
  const controller: { current?: TowerRoundController } = {};
  const panel = new TowerPanel(ctx.ui, ts, {
    onPick: (index) => controller.current?.pick(index),
    onHint: () => controller.current?.hint(),
    onNext: () => controller.current?.next(),
    onSubmit: (value) => controller.current?.submit(value),
    onDigits: (digits) => card.showDigits(digits),
  });
  const card = new TowerQuestionCard(panel.question, ts);
  let size = { width: 1, height: 1 };

  const frame = (): void => {
    // The celebration card takes the panel's place (right side when wide, bottom when narrow).
    const done = ctx.ui.querySelector('.tower-done');
    const box = (done ?? panel.panel).getBoundingClientRect();
    const canvas = ctx.canvas.getBoundingClientRect();
    const shown = !!done || !panel.panel.hidden;
    const wide = shown && box.width < canvas.width * 0.6 && box.top < canvas.top + 120;
    climb.setArea({
      ...size,
      coverRight: wide ? canvas.right - box.left + 8 : 0,
      coverBottom: shown && !wide ? canvas.bottom - box.top + 8 : 0,
    });
  };

  const c = new TowerRoundController(ctx, ts, flow, panel, card, {
    onFloorDone(floor) {
      floors.light(floor);
      zoom.reset();
      climb.climbTo(floor + 1);
    },
    onLevelDone(earned, stars) {
      const { reasoning } = towerRun;
      if (reasoning && !reasoned) {
        // The top floor: the expression stone, then this celebration with its outcome counted.
        reasoned = true;
        startTowerReasoningFloor(
          ctx,
          ts,
          panel,
          c,
          { ...towerRun, reasoning },
          {
            onFloorDone: (floor) => this.onFloorDone(floor),
            onNext: () => this.onLevelDone(c.tally.earned(), c.tally.stars()),
          },
          ctx.stage,
        );
        frame();
        return;
      }
      ctx.finished?.();
      panel.hide();
      panel.say(ts('doneTitle'));
      floors.celebrate();
      climb.climbTo(FLOOR_COUNT);
      ctx.audio.celebrate();
      ctx.announce(ts('doneTitle'));
      const bonus = ctx.firstCompletion ? LEVEL_COMPLETE_BONUS : null;
      const exit = () => ctx.exit({ completed: true });
      const stageLine = ts('stageLine', { n: ctx.stage, m: ctx.definition.stages, stars });
      showTowerCelebration(ctx.ui, ts, earned, stars, exit, bonus, stageLine);
      frame();
    },
  });
  controller.current = c;
  listenTowerKeys(c, ctx.ui, ctx.disposer.signal);
  if (import.meta.env.MODE === 'test') {
    ctx.disposer.onDispose(installTowerTestHook(flow, floors, climb));
  }

  c.startRound();
  panel.say(ts('intro'));
  ctx.announce(ts('intro'));
  let frames = 0;
  let maxCalls = 0;

  return {
    scene,
    camera: climb.camera,
    update(dt, time) {
      c.update(dt);
      floors.update(dt, time);
      climb.update(dt);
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
      zoomHandle.dispose();
      sun.shadow.dispose();
      panel.destroy();
    },
  };
}

const towerModule: LevelModule = { start };
export default towerModule;
export { start };
