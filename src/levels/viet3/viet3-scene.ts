// Grade-3 Vietnamese as a level (own chunk): a run of one stage on the card of the grade-1 subjects.
// This child reads alone, so nothing is read aloud.
import { VIET3_LEVEL } from '../../viet3/viet3-access';
import { VIET3_STAGES, viet3StageGuide, viet3StageName } from '../../viet3/viet3-stages';
import { startGrade1Stage } from '../math1/grade1-stage-scene';
import { planStageRun } from '../math1/math1-run-plan';
import { installStageTestHook } from '../math1/math1-test-hook';
import type { LevelContext, LevelModule, LevelSession } from '../shared/level-types';

function start(ctx: LevelContext): LevelSession {
  const skills = VIET3_STAGES.find((row) => row.stage === ctx.stage)?.skills ?? [];
  return startGrade1Stage(ctx, {
    sceneName: VIET3_LEVEL,
    title: viet3StageName(ctx.stage),
    guide: viet3StageGuide(ctx.stage),
    rounds: planStageRun(ctx.learning, ctx.definition.rounds, skills),
    panelClass: 'viet3-panel',
    installHook:
      import.meta.env.MODE === 'test'
        ? (controller) =>
            installStageTestHook(controller, {
              windowKey: '__viet3',
              level: VIET3_LEVEL,
              skills: VIET3_STAGES.flatMap((row) => row.skills),
            })
        : undefined,
  });
}

const viet3Module: LevelModule = { start };
export default viet3Module;
export { start };
