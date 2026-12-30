// Grade-1 Vietnamese as a level (own chunk): a run of one stage in the same
// castle as grade-1 maths, with its own questions, words and speaker.

import { startGrade1Stage } from '../math1/grade1-stage-scene';
import { planStageRun } from '../math1/math1-run-plan';
import { installStageTestHook } from '../math1/math1-test-hook';
import type { LevelContext, LevelModule, LevelSession } from '../shared/level-types';
import { vietQuestionAloud, vietStepAloud } from './viet1-aloud';
import { VIET1_STAGES, vietStageGuide, vietStageName } from './viet1-stages';
import { showWordsToRead } from './viet1-word-line';
import './viet1-panel.css';
import './viet1-panel-phones.css';
import './viet1-order-phones.css';
import './viet1-match.css';
import './viet1-sentence.css';
import './viet1-text.css';
import './viet1-text-small.css';
import './viet1-passage.css';
import './viet1-passage-sideways.css';
import './viet1-passage-phones.css';
import './viet1-passage-short.css';
import './viet1-passage-shorter.css';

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
    onRoundShown(card, plan) {
      card.toggleAttribute('data-words', true);
      showWordsToRead(card, (plan.item as { kind?: string }).kind);
    },
  });
}

const viet1Module: LevelModule = { start };
export default viet1Module;
export { start };
