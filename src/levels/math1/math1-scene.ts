// Grade-1 maths as a level (own chunk): a run of one stage in the number castle, with the castle's
// panel, keys and camera, and with questions, words and stages of its own.
import { Scene } from 'three';
import { grade1StageGuide, grade1StageName } from '../../grade1/grade1-words';
import { NumberfortCamera } from '../numberfort/numberfort-camera';
import { showNumberfortCelebration } from '../numberfort/numberfort-celebration';
import { buildNumberfortDiorama } from '../numberfort/numberfort-diorama-builder';
import { listenNumberfortKeys } from '../numberfort/numberfort-input';
import { NumberfortPanel } from '../numberfort/numberfort-panel';
import { NumberfortRoundController } from '../numberfort/numberfort-round-controller';
import { LEVEL_COMPLETE_BONUS } from '../shared/level-run-result';
import type { LevelContext, LevelModule, LevelSession } from '../shared/level-types';
import { attachLevelZoom } from '../shared/level-zoom';
import { panelCover } from '../shared/panel-cover';
import '../shared/level-zoom.css';
import { planGrade1Run } from './math1-run-plan';
import { math1Strings } from './math1-strings';
import { installMath1TestHook } from './math1-test-hook';
import '../numberfort/numberfort-level.css';
import '../numberfort/numberfort-small-upright.css';

function start(ctx: LevelContext): LevelSession {
  const cs = math1Strings(ctx.defineStrings);
  const words = { title: grade1StageName(ctx.stage), guide: grade1StageGuide(ctx.stage) };
  const scene = new Scene();
  scene.name = 'math1';
  buildNumberfortDiorama(scene);
  const view = new NumberfortCamera();
  const zoomHandle = attachLevelZoom(ctx.canvas, {
    container: ctx.ui,
    onFactor: (factor) => view.setZoomFactor(factor),
    zoomInLabel: cs('zoomIn'),
    zoomOutLabel: cs('zoomOut'),
  });
  const panel = new NumberfortPanel(ctx.ui, cs, {
    onHint: () => controller.current?.hint(),
    onNext: () => controller.current?.next(),
  });
  panel.panel.classList.add('math1-panel');
  let size = { width: 1, height: 1 };

  const frame = (): void => {
    // The card at the end takes the panel's place.
    const done = ctx.ui.querySelector('.numberfort-done');
    const cover = done ?? (panel.panel.hidden ? undefined : panel.panel);
    const canvas = ctx.canvas.getBoundingClientRect();
    view.setArea({ ...size, ...panelCover(canvas, cover?.getBoundingClientRect()) });
  };

  const controller: { current?: NumberfortRoundController } = {};
  const rounds = planGrade1Run(ctx.learning, ctx.definition.rounds, ctx.stage);
  const c = new NumberfortRoundController(
    ctx,
    cs,
    rounds,
    panel,
    {
      onRoundDone: () => zoomHandle.zoom.reset(),
      onLevelDone(earned, stars) {
        ctx.finished?.();
        // The zoom buttons would lie over the card, and nothing is left to look at closer.
        zoomHandle.dispose();
        panel.hide();
        panel.say(cs('doneTitle'));
        ctx.audio.celebrate();
        ctx.announce(cs('doneTitle'));
        const bonus = ctx.firstCompletion ? LEVEL_COMPLETE_BONUS : null;
        const exit = () => ctx.exit({ completed: true });
        const stageLine = cs('stageLine', { n: ctx.stage, stars });
        showNumberfortCelebration(ctx.ui, cs, earned, stars, exit, bonus, stageLine, false);
        frame();
      },
    },
    words,
  );
  controller.current = c;
  listenNumberfortKeys(c, ctx.ui, ctx.disposer.signal);
  if (import.meta.env.MODE === 'test') ctx.disposer.onDispose(installMath1TestHook(c));
  c.startRound();

  return {
    scene,
    camera: view.camera,
    update(dt) {
      c.update(dt);
      view.update();
    },
    resize(width, height) {
      size = { width, height };
      frame();
    },
    dispose() {
      zoomHandle.dispose();
      c.destroy();
      panel.destroy();
    },
  };
}

const math1Module: LevelModule = { start };
export default math1Module;
export { start };
