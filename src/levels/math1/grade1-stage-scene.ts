// A run of one grade-1 stage in the number castle, shared by maths and
// Vietnamese: the castle's panel, keys and camera, with each subject's own
// stage words, run plan, speaker words, test hook and extra sheet.
import { Scene } from 'three';
import { NumberfortCamera } from '../numberfort/numberfort-camera';
import { showNumberfortCelebration } from '../numberfort/numberfort-celebration';
import { buildNumberfortDiorama } from '../numberfort/numberfort-diorama-builder';
import { listenNumberfortKeys } from '../numberfort/numberfort-input';
import { NumberfortPanel } from '../numberfort/numberfort-panel';
import { NumberfortRoundController } from '../numberfort/numberfort-round-controller';
import { drawOnlyChanges } from '../shared/draw-only-changes';
import { LEVEL_COMPLETE_BONUS } from '../shared/level-run-result';
import type { LevelContext, LevelSession } from '../shared/level-types';
import { attachLevelZoom } from '../shared/level-zoom';
import { panelCover } from '../shared/panel-cover';
import type { ReasoningRoundPlan } from '../shared/reasoning-round-slot';
import '../shared/level-zoom.css';
import { buttonWithNumber } from './button-with-number';
import { createRunVoice, SILENT_RUN } from './math1-run-voice';
import { math1Strings } from './math1-strings';
import '../numberfort/numberfort-level.css';
import '../numberfort/numberfort-small-upright.css';
import './math1-panel.css';
import './math1-around-the-card.css';
import './math1-panel-parts.css';
import './math1-panel-phones.css';
import './math1-four-answers.css';
import './math1-two-step-and-pictures.css';
import './math1-long-stories.css';
import './math1-low-phones.css';
import './math1-small-windows.css';

export interface Grade1StageScene {
  readonly sceneName: string;
  readonly title: string;
  readonly guide: string;
  readonly rounds: ReasoningRoundPlan[];
  /** The class whose sheet lays the card out; absent: the card all grade-1 questions share. */
  readonly cardClass?: string;
  /** Extra class beside it, for the subject's own sheet. */
  readonly panelClass?: string;
  /** What is read to the child, and when the next step comes up. Absent: a child who reads alone. */
  readonly aloud?: (item: ReasoningRoundPlan['item'], stepIndex: number) => string;
  readonly stepAloud?: (item: ReasoningRoundPlan['item'], stepIndex: number) => string;
  readonly installHook?: (controller: NumberfortRoundController) => () => void;
  readonly onRoundShown?: (card: HTMLElement, plan: ReasoningRoundPlan) => void;
  /** After the last question, when the card at the end takes the panel's place. */
  readonly onRunDone?: () => void;
}

export function startGrade1Stage(ctx: LevelContext, own: Grade1StageScene): LevelSession {
  const cs = math1Strings(ctx.defineStrings);
  const words = { title: own.title, guide: own.guide };
  const scene = new Scene();
  scene.name = own.sceneName;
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
  // Laid out by the grade-1 sheets: none of the castle's many sizes of the card fits.
  panel.panel.classList.replace('numberfort-panel', own.cardClass ?? 'math1-panel');
  if (own.panelClass) panel.panel.classList.add(own.panelClass);
  let size = { width: 1, height: 1 };

  const frame = (): void => {
    // The card at the end takes the panel's place.
    const done = ctx.ui.querySelector('.numberfort-done');
    const cover = done ?? (panel.panel.hidden ? undefined : panel.panel);
    const canvas = ctx.canvas.getBoundingClientRect();
    view.setArea({ ...size, ...panelCover(canvas, cover?.getBoundingClientRect()) });
  };

  const voice = own.aloud ? createRunVoice(ctx.disposer.signal, own.aloud) : SILENT_RUN;
  const readAloud = (text: string): void => {
    ctx.announce(text);
    voice.remark(text);
  };
  const controller: { current?: NumberfortRoundController } = {};
  const c = new NumberfortRoundController(
    { ...ctx, announce: readAloud },
    cs,
    own.rounds,
    panel,
    {
      onRoundDone() {
        zoomHandle.zoom.reset();
        // Only what the card says of an answer it had to show; praise stays unread.
        voice.over(panel.panel.querySelector('.feedback.gentle')?.textContent ?? '');
      },
      nextStepAloud: (stepIndex) => (c.plan && own.stepAloud?.(c.plan.item, stepIndex)) || '',
      onLevelDone(earned, stars) {
        voice.end();
        own.onRunDone?.();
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
      onRoundShown(card, plan) {
        voice.ask(card, plan.item, () => c.currentStep());
        own.onRoundShown?.(card, plan);
      },
    },
    words,
  );
  controller.current = c;
  listenNumberfortKeys(c, ctx.ui, ctx.disposer.signal, buttonWithNumber);
  // Touching things is work too: no hint offers itself meanwhile.
  const { signal } = ctx.disposer;
  for (const work of ['pointerdown', 'keydown'] as const)
    panel.panel.addEventListener(work, () => c.stillBusy(), { signal });
  if (import.meta.env.MODE === 'test' && own.installHook)
    ctx.disposer.onDispose(own.installHook(c));
  c.startRound();

  return {
    scene,
    camera: view.camera,
    wantsRender: drawOnlyChanges(scene, view.camera),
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
