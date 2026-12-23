// Dial-scale questions (meas-kg-read): the first step reads the needle, the second takes away the
// weight the story tells. Most steps are typed, so the number itself says which mistake it was; the
// options of a choice carry the same numbers and need no other look.
import type { SceneBody } from '../geometry/geo-scene-types';
import { type KilogramDial, printedBeside } from '../measurement/kilogram-dial';
import type { WrongAnswerContext, WrongAnswerExplanation } from './wrong-answer-explanation';
import type { WrongAnswerKey } from './wrong-answer-strings';

/** What to say when the child stops at the reading, by story. */
const READ_ONLY: Readonly<Record<string, WrongAnswerKey>> = {
  kgBasket: 'kgReadOnlyBasket',
  kgHoldPet: 'kgReadOnlyPet',
};

function misread(answer: number, dial: KilogramDial, told: unknown): WrongAnswerKey {
  const beside = printedBeside(dial);
  if (beside.includes(answer)) return 'kgPrintedNumber';
  // Past the end of the dial there is no tick to have mistaken.
  if (Math.abs(answer - dial.kg) === 1 && answer <= dial.max)
    return beside.length > 0 ? 'kgOneTickOff' : 'kgNumberBeside';
  return answer === told ? 'kgToldNotRead' : 'kgReadAgain';
}

function notSubtracted(answer: number, dial: KilogramDial, told: number, story: string) {
  if (answer === dial.kg) return READ_ONLY[story] ?? 'kgReadOnlyMore';
  if (answer === dial.kg + told) return story === 'kgCompare' ? 'kgAddedMore' : 'kgAddedParts';
  return answer === told ? 'kgToldAgain' : 'kgSubtractAgain';
}

export function explainKilogram(ctx: WrongAnswerContext): WrongAnswerExplanation | null {
  const scene = ctx.item.scene as SceneBody | undefined;
  const answer = ctx.wrongNumber;
  if (scene?.kind !== 'balance' || !scene.dial || answer === undefined) return null;
  const { key: story, params } = ctx.item.story;
  if (ctx.stepIndex === 0) return { key: misread(answer, scene.dial, params?.n) };
  return { key: notSubtracted(answer, scene.dial, Number(params?.n), story) };
}
