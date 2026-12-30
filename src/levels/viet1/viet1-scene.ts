// Grade-1 Vietnamese as a level (own chunk): a run of one stage in the same
// castle as grade-1 maths, with its own questions, words and speaker.

import { startGrade1Stage } from '../math1/grade1-stage-scene';
import { planStageRun } from '../math1/math1-run-plan';
import { installStageTestHook } from '../math1/math1-test-hook';
import type { LevelContext, LevelModule, LevelSession } from '../shared/level-types';
import { vietQuestionAloud, vietStepAloud } from './viet1-aloud';
import { VIET1_STAGES, vietStageGuide, vietStageName } from './viet1-stages';
import './viet1-panel.css';
import './viet1-panel-phones.css';
import './viet1-match.css';
import './viet1-sentence.css';

function start(ctx: LevelContext): LevelSession {
  const skills = VIET1_STAGES.find((row) => row.stage === ctx.stage)?.skills ?? [];
  return startGrade1Stage(ctx, {
    sceneName: 'viet1',
    title: vietStageName(ctx.stage),
    guide: vietStageGuide(ctx.stage),
    rounds: planStageRun(ctx.learning, ctx.definition.rounds, skills),
    panelClass: 'viet1-panel',
    aloud: vietQuestionAloud,
    stepAloud: vietStepAloud,
    installHook:
      import.meta.env.MODE === 'test'
        ? (controller) =>
            installStageTestHook(controller, {
              windowKey: '__viet1',
              level: 'viet1',
              skills: VIET1_STAGES.flatMap((row) => row.skills),
            })
        : undefined,
    onRoundShown(card) {
      card.toggleAttribute('data-words', true);
      // The word to read stands on its own line, never broken across lines.
      const story = card.querySelector('.kit-step-card__story');
      const words = story?.querySelector('.kit-question-line > span') ?? story;
      const text = words?.textContent ?? '';
      const colon = text.lastIndexOf(':');
      if (words && colon >= 0 && text.slice(colon + 1).trim()) {
        const word = document.createElement('span');
        word.className = 'viet1-word-line';
        word.textContent = text.slice(colon + 1).trim();
        words.textContent = `${text.slice(0, colon + 1)} `;
        words.append(word);
      }
      // A sentence takes smaller letters than a word, and two lines where one is too narrow.
      const lines = card.querySelectorAll(
        '.viet1-word-line, .kit-step__statement, .kit-match__left',
      );
      const isLong = (line: Element) => (line.textContent ?? '').trim().split(/\s+/).length > 2;
      card.toggleAttribute('data-sentence', [...lines].some(isLong));
    },
  });
}

const viet1Module: LevelModule = { start };
export default viet1Module;
export { start };
