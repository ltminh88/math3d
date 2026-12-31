// Garden level scene (own chunk): builds the garden, the flower row, the balance and the seed
// bags, plans six rounds over the pattern / unknown / expression skills (kinds rotating, tiers by
// skill box) and wires the panel, the step cards, keys and the celebration ("Về cổng" exits as
// completed after every round was recorded).
import { Scene } from 'three';
import { drawOnlyChanges } from '../shared/draw-only-changes';
import { LEVEL_COMPLETE_BONUS } from '../shared/level-run-result';
import type { LevelContext, LevelModule, LevelSession } from '../shared/level-types';
import { attachLevelZoom } from '../shared/level-zoom';
import '../shared/level-zoom.css';
import { wordsForSkill } from '../../practice/words-for-skill';
import { withGardenAddSubRound } from './garden-add-sub-slots';
import { GardenBalanceView } from './garden-balance-view';
import { GardenCamera } from './garden-camera';
import { showGardenCelebration } from './garden-celebration';
import { buildGardenDiorama } from './garden-diorama-builder';
import { listenGardenKeys } from './garden-input';
import { GardenPanel } from './garden-panel';
import { GardenPatternRowView } from './garden-pattern-row-view';
import { gardenPromptRenderer, type PromptRenderer } from './garden-prompt-render';
import { GardenRoundController, type GardenViews } from './garden-round-controller';
import { GardenRoundFlow } from './garden-round-flow';
import { GARDEN_SKILLS, planGardenRun } from './garden-round-plan';
import { GardenSeedBagView } from './garden-seed-bag-view';
import { gardenStrings } from './garden-strings';
import { installGardenTestHook } from './garden-test-hook';
import './garden-level.css';
import '../shared/level-column-sums.css';
import '../shared/level-column-sums-small.css';
import './garden-celebration-and-responsive.css';
import './garden-small-windows.css';

const TRACK_DRAW_CALLS = import.meta.env.MODE === 'test';

function start(ctx: LevelContext): LevelSession {
  const gs = gardenStrings(ctx.defineStrings);
  const scene = new Scene();
  scene.name = 'garden';
  const { sun } = buildGardenDiorama(scene, ctx.stage);
  const views: GardenViews = {
    row: new GardenPatternRowView(ctx.reducedMotion),
    balance: new GardenBalanceView(ctx.reducedMotion),
    bags: new GardenSeedBagView(ctx.reducedMotion),
  };
  scene.add(views.row.group, views.balance.group, views.bags.group);
  const view = new GardenCamera();
  // Phase 25b: pinch + wheel + +/− buttons zoom the camera around the auto-fit distance.
  // The garden has no drag input, so there is nothing for a pinch to cancel; its frame
  // never changes between rounds, so the zoom is kept across rounds on purpose.
  const zoomHandle = attachLevelZoom(ctx.canvas, {
    container: ctx.ui,
    onFactor: (factor) => {
      view.setZoomFactor(factor);
      ctx.ui.dataset.zoomFactor = String(factor);
    },
    zoomInLabel: gs('zoomIn'),
    zoomOutLabel: gs('zoomOut'),
  });
  ctx.ui.dataset.zoomFactor = '1';
  const plan = withGardenAddSubRound(
    planGardenRun(ctx.learning, ctx.definition, ctx.stage),
    ctx.learning.stats(),
    ctx.learning.rng,
    ctx.stage,
    ctx.learning.lastRun?.previous,
  );
  const flow = new GardenRoundFlow(plan, () => performance.now(), ctx.learning.lastRun);
  // The garden renderer only knows the garden skills' stories; the add/sub
  // round renders through its own family's renderer (the market pattern).
  const gardenRender = gardenPromptRenderer(gs);
  const render: PromptRenderer = (prompt) => {
    const skillId = flow.round?.skillId;
    if (skillId && !GARDEN_SKILLS.includes(skillId)) {
      return wordsForSkill(skillId)(prompt);
    }
    return gardenRender(prompt);
  };
  const controller: { current?: GardenRoundController } = {};
  const panel = new GardenPanel(ctx.ui, gs, {
    onHint: () => controller.current?.hint(),
    onNext: () => controller.current?.next(),
  });
  let size = { width: 1, height: 1 };
  let doneCard: HTMLElement | undefined;

  const frame = (): void => {
    const canvas = ctx.canvas.getBoundingClientRect();
    // What covers the canvas: VLM's line on top, and the panel (or the celebration card) on the
    // right when it stands there (wide, short landscape) or along the bottom (portrait).
    const cover = doneCard ?? (panel.panel.hidden ? undefined : panel.panel);
    const box = cover?.getBoundingClientRect();
    const right = !!box && box.left + box.width / 2 > canvas.left + canvas.width * 0.6;
    const guide = panel.guide.getBoundingClientRect();
    view.setArea({
      ...size,
      coverTop: guide.height > 0 ? Math.max(0, guide.bottom - canvas.top + 6) : 0,
      coverRight: box && right ? canvas.right - box.left + 8 : 0,
      coverBottom: box && !right ? canvas.bottom - box.top + 8 : 0,
    });
  };

  const c = new GardenRoundController(ctx, gs, flow, panel, views, render, {
    onLevelDone(earned, stars) {
      ctx.finished?.();
      panel.hide();
      panel.say(gs('doneTitle'));
      views.row.group.visible = true;
      views.row.show([]);
      ctx.audio.celebrate();
      ctx.announce(gs('doneTitle'));
      const bonus = ctx.firstCompletion ? LEVEL_COMPLETE_BONUS : null;
      const exit = () => ctx.exit({ completed: true });
      const stageLine = gs('stageLine', { n: ctx.stage, m: ctx.definition.stages, stars });
      doneCard = showGardenCelebration(ctx.ui, gs, earned, stars, exit, bonus, stageLine);
      frame();
    },
  });
  controller.current = c;
  listenGardenKeys(c, ctx.ui, ctx.disposer.signal);
  if (import.meta.env.MODE === 'test') {
    ctx.disposer.onDispose(installGardenTestHook(flow, views, render, c));
  }

  c.startRound();
  panel.say(gs('intro'));
  ctx.announce(gs('intro'));
  let frames = 0;
  let maxCalls = 0;

  return {
    scene,
    camera: view.camera,
    wantsRender: drawOnlyChanges(scene, view.camera),
    update(dt, time) {
      c.update(dt);
      views.row.update(dt, time);
      views.balance.update(dt);
      views.bags.update(dt);
      frames += 1;
      if (frames % 30 === 0) frame();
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
      c.destroy();
      panel.destroy();
    },
  };
}

const gardenModule: LevelModule = { start };
export default gardenModule;
export { start };
