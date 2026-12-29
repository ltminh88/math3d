// Grade-1 Vietnamese as a level (own chunk): a run of one stage in the same
// castle as grade-1 maths, with its own questions, words and speaker.

import { getLanguage } from '../../i18n/i18n';
import type { PracticeItem } from '../../practice/practice-scene';
import { questionVoice } from '../../ui/kit/question-voice';
import { vietItemForStage } from '../../viet1/viet-generators';
import { startGrade1Stage } from '../math1/grade1-stage-scene';
import { planStageRun } from '../math1/math1-run-plan';
import { installStageTestHook } from '../math1/math1-test-hook';
import type { LevelContext, LevelModule, LevelSession } from '../shared/level-types';
import { vietQuestionAloud, vietStepAloud } from './viet1-aloud';
import { VIET1_STAGES, vietStageGuide, vietStageName } from './viet1-stages';
import './viet1-panel.css';

function start(ctx: LevelContext): LevelSession {
  const skills = VIET1_STAGES.find((row) => row.stage === ctx.stage)?.skills ?? [];
  return startGrade1Stage(ctx, {
    sceneName: 'viet1',
    title: vietStageName(ctx.stage),
    guide: vietStageGuide(ctx.stage),
    rounds: planStageRun(
      ctx.learning,
      ctx.definition.rounds,
      skills,
      (_skillId, tier) =>
        vietItemForStage(ctx.stage, ctx.learning.rng, tier, {
          voice: getLanguage() === 'vi' && questionVoice().hasVoice(),
        }) as unknown as PracticeItem,
    ),
    panelClass: 'viet1-panel',
    aloud: vietQuestionAloud,
    stepAloud: vietStepAloud,
    installHook: (controller) =>
      installStageTestHook(controller, {
        windowKey: '__viet1',
        level: 'viet1',
        skills: VIET1_STAGES.flatMap((row) => row.skills),
      }),
    onRoundShown(card) {
      card.toggleAttribute('data-words', true);
    },
  });
}

const viet1Module: LevelModule = { start };
export default viet1Module;
export { start };
