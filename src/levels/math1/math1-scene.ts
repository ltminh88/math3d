// Grade-1 maths as a level (own chunk): a run of one stage in the number castle, with the castle's
// panel, keys and camera, and with questions, words and stages of its own.
import { Scene } from 'three';
import { grade1StageGuide, grade1StageName } from '../../grade1/grade1-words';
import { stepAloud } from '../../grade1/question-aloud';
import { NumberfortCamera } from '../numberfort/numberfort-camera';
import { showNumberfortCelebration } from '../numberfort/numberfort-celebration';
import { buildNumberfortDiorama } from '../numberfort/numberfort-diorama-builder';
import { listenNumberfortKeys } from '../numberfort/numberfort-input';
import { NumberfortPanel } from '../numberfort/numberfort-panel';
import { NumberfortRoundController } from '../numberfort/numberfort-round-controller';
import { drawOnlyChanges } from '../shared/draw-only-changes';
import { LEVEL_COMPLETE_BONUS } from '../shared/level-run-result';
import type { LevelContext, LevelModule, LevelSession } from '../shared/level-types';
import { attachLevelZoom } from '../shared/level-zoom';
import { panelCover } from '../shared/panel-cover';
import '../shared/level-zoom.css';
import { buttonWithNumber } from './button-with-number';
import { planGrade1Run } from './math1-run-plan';
import { createRunVoice } from './math1-run-voice';
import { math1Strings } from './math1-strings';
import { installMath1TestHook } from './math1-test-hook';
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
  // Laid out by this level's own sheets: none of the castle's many sizes of the card fits.
  panel.panel.classList.replace('numberfort-panel', 'math1-panel');
  let size = { width: 1, height: 1 };

  const frame = (): void => {
    // The card at the end takes the panel's place.
    const done = ctx.ui.querySelector('.numberfort-done');
    const cover = done ?? (panel.panel.hidden ? undefined : panel.panel);
    const canvas = ctx.canvas.getBoundingClientRect();
    view.setArea({ ...size, ...panelCover(canvas, cover?.getBoundingClientRect()) });
  };

  const voice = createRunVoice(ctx.disposer.signal);
  const readAloud = (text: string): void => {
    ctx.announce(text);
    voice.remark(text);
  };
  const controller: { current?: NumberfortRoundController } = {};
  const rounds = planGrade1Run(ctx.learning, ctx.definition.rounds, ctx.stage);
  const c = new NumberfortRoundController(
    { ...ctx, announce: readAloud },
    cs,
    rounds,
    panel,
    {
      onRoundDone() {
        zoomHandle.zoom.reset();
        // Only what the card says of an answer it had to show; praise stays unread.
        voice.over(panel.panel.querySelector('.feedback.gentle')?.textContent ?? '');
      },
      nextStepAloud: (stepIndex) => (c.plan ? stepAloud(c.plan.item, stepIndex) : ''),
      onLevelDone(earned, stars) {
        voice.end();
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
        // "bên trái" needs smaller letters on its button than "8" (math1-panel-parts.css).
        const answers = card.querySelectorAll('.kit-choices button');
        const words = [...answers].some((button) => /\p{L}{2}/u.test(button.textContent ?? ''));
        card.toggleAttribute('data-words', words);
        // Pictures to count stand in rows of five: the sheet keeps the row break.
        const pictures = [...answers].some((button) => button.textContent?.includes('\n'));
        card.toggleAttribute('data-pictures', pictures);
        // "4 + 3 = ?" has room for larger signs than a sentence.
        const story = card.querySelector('.kit-step-card__story')?.textContent?.trim();
        if (story && !/\p{L}/u.test(story)) card.dataset.sum = story.length > 11 ? 'long' : 'short';
        // A little story is longer than every other question: phones give it smaller letters.
        card.toggleAttribute('data-tale', (story?.length ?? 0) > 45);
      },
    },
    words,
  );
  controller.current = c;
  listenNumberfortKeys(c, ctx.ui, ctx.disposer.signal, buttonWithNumber);
  // Touching things to count is work too: no hint offers itself meanwhile.
  const { signal } = ctx.disposer;
  for (const work of ['pointerdown', 'keydown'] as const)
    panel.panel.addEventListener(work, () => c.stillBusy(), { signal });
  if (import.meta.env.MODE === 'test') ctx.disposer.onDispose(installMath1TestHook(c));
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

const math1Module: LevelModule = { start };
export default math1Module;
export { start };
