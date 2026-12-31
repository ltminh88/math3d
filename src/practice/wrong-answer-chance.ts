// Chance bag / dice explanations: the wrong option's tag says what the child
// chose versus what is right; a two-draw bag question gets the check sentence.
import {
  numParam,
  type WrongAnswerContext,
  type WrongAnswerExplanation,
} from './wrong-answer-explanation';

export function explainChance(ctx: WrongAnswerContext): WrongAnswerExplanation | null {
  if (!ctx.option) return null;
  const tag = ctx.option.misconception;
  const bag = ctx.skillId === 'chance-bag';
  // The face is on the step prompt ("ra mặt {face} chấm"), not on the story.
  const face = numParam(ctx.step.prompt.params, 'face');
  // A wrong option's tag says what the child chose (before the dash) versus what is
  // right (after it): "certain-when-possible" = chose "certain", correct is "possible".
  const [chosen, right] = tag?.split('-when-') ?? [];
  if (bag) {
    // Drawing two of one colour: a one-draw sentence does not fit. A mixed
    // draw keeps the colour sentences below.
    const event = ctx.step.prompt.key;
    if (event.endsWith('EventTwo')) return { key: 'dataChanceBagCheck' };
  }
  if (tag === undefined || chosen === undefined || right === undefined)
    return bag ? { key: 'dataChanceBagCheck' } : { key: 'dataChanceDiceAll' };
  if (bag) {
    if (chosen === 'certain' && right === 'possible') return { key: 'dataChanceBagCertain' };
    if (right === 'impossible') return { key: 'dataChanceBagNotThere' };
    if (chosen === 'possible') return { key: 'dataChanceBagAnyOther' };
    return { key: 'dataChanceBagIsThere' };
  }
  if (chosen === 'certain' && right === 'possible') {
    if (face === undefined) return { key: 'dataChanceDiceAll' };
    return { key: 'dataChanceDiceCertain', params: { face } };
  }
  if (right === 'certain') return { key: 'dataChanceDiceAll' };
  if (right === 'possible') {
    if (face === undefined) return { key: 'dataChanceDiceAll' };
    return { key: 'dataChanceDiceIsThere', params: { face } };
  }
  if (right === 'impossible') {
    if (face === undefined) return { key: 'dataChanceDiceAll' };
    return { key: 'dataChanceDiceNotThere', params: { face } };
  }
  return { key: 'dataChanceDiceAll' };
}
