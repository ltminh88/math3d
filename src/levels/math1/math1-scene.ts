// Grade-1 maths as a level (own chunk): a run of one stage in the number
// castle, with questions, words and stages of its own. The body of the run
// is shared with grade-1 Vietnamese (grade1-stage-scene.ts).
import { grade1StageGuide, grade1StageName } from '../../grade1/grade1-words';
import { questionAloud, stepAloud } from '../../grade1/question-aloud';
import type { LevelContext, LevelModule, LevelSession } from '../shared/level-types';
import { startGrade1Stage } from './grade1-stage-scene';
import { planGrade1Run } from './math1-run-plan';
import { installMath1TestHook } from './math1-test-hook';

function start(ctx: LevelContext): LevelSession {
  return startGrade1Stage(ctx, {
    sceneName: 'math1',
    title: grade1StageName(ctx.stage),
    guide: grade1StageGuide(ctx.stage),
    rounds: planGrade1Run(ctx.learning, ctx.definition.rounds, ctx.stage),
    aloud: questionAloud,
    stepAloud,
    installHook: import.meta.env.MODE === 'test' ? installMath1TestHook : undefined,
    onRoundShown(card) {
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
  });
}

const math1Module: LevelModule = { start };
export default math1Module;
export { start };
