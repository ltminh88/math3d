// Grade-3 Vietnamese as a level (own chunk): a run of one stage on the card of the grade-1 subjects.
// This child reads alone, so nothing is read aloud.
import { READING_TEXTS } from '../../viet3/reading-texts';
import { VIET3_LEVEL } from '../../viet3/viet3-access';
import { VIET3_STAGES, viet3StageGuide, viet3StageName } from '../../viet3/viet3-stages';
import { startGrade1Stage } from '../math1/grade1-stage-scene';
import { planStageRun } from '../math1/math1-run-plan';
import type { LevelContext, LevelModule, LevelSession } from '../shared/level-types';
import { PLAIN_CARD } from './plain-card';
import { readingStage } from './reading-stage';
import { installViet3TestHook } from './viet3-test-hook';

function start(ctx: LevelContext): LevelSession {
  const skills = VIET3_STAGES.find((row) => row.stage === ctx.stage)?.skills ?? [];
  const texts = READING_TEXTS[ctx.stage];
  return startGrade1Stage(ctx, {
    sceneName: VIET3_LEVEL,
    title: viet3StageName(ctx.stage),
    guide: viet3StageGuide(ctx.stage),
    ...(texts
      ? { panelClass: 'viet3-panel', ...readingStage(ctx, texts) }
      : { ...PLAIN_CARD, rounds: planStageRun(ctx.learning, ctx.definition.rounds, skills) }),
    installHook: import.meta.env.MODE === 'test' ? installViet3TestHook : undefined,
  });
}

const viet3Module: LevelModule = { start };
export default viet3Module;
export { start };
