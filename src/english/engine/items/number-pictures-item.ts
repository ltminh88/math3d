// number-pictures generator (LOOK workbook, pure): one written picture story the stage has the
// words for (its `minStage`; earlier stages have none and throw), its pictures
// shuffled so they never already stand in story order. Two forms: the story lines (one picture
// per line), or a description that joins the first two steps as "First …, then …" and adds
// "Then …" for each later step.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import { contentStageOf } from '../../content/look-ex/look-ex-stage-table';
import {
  PICTURE_STORIES,
  type PictureStoryStep,
} from '../../content/look-wb/look-wb-picture-stories';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

/** Stages 1–7 (Starter to the U3–U4 review) are lessons 1–4: stories stay at 3 steps. */
const SHORT_STORY_LAST_STAGE = 7;

function pictureOf(word: string): string {
  const picture = lookWordByName(word)?.picture;
  if (!picture) throw new Error(`number-pictures: no LOOK picture for "${word}"`);
  return picture;
}

const clause = (step: PictureStoryStep): string =>
  step.line.replace(/\.$/, '').replace(/^We /, 'we ');

/** "First I …, then I …." and one "Then I …." line per later step. */
export function describedOrder(steps: readonly PictureStoryStep[]): string[] {
  const [first, second, ...rest] = steps;
  if (!first || !second) throw new Error('number-pictures: a story needs at least two steps');
  return [
    `First ${clause(first)}, then ${clause(second)}.`,
    ...rest.map((step) => `Then ${clause(step)}.`),
  ];
}

/** A shuffle of 0..n-1 that is never the identity (the board must need numbering). */
function shownOrder(rng: Rng, n: number): number[] {
  const identity = Array.from({ length: n }, (_, i) => i);
  const shown = shuffle(rng, [...identity]);
  if (shown.every((v, i) => v === i)) shown.push(shown.shift() as number);
  return shown;
}

export function numberPicturesItem(
  skillId: EnglishSkillId,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  const maxSteps = contentStageOf(unit) <= SHORT_STORY_LAST_STAGE ? 3 : 4;
  const stories = PICTURE_STORIES.filter(
    (story) => story.minStage <= contentStageOf(unit) && story.steps.length <= maxSteps,
  );
  if (stories.length === 0) {
    throw new Error(`number-pictures: no picture story for workbook stage ${unit.stage}`);
  }
  const { steps } = pick(rng, stories);
  const lines = rng() < 0.5 ? steps.map((step) => step.line) : describedOrder(steps);
  const shown = shownOrder(rng, steps.length);
  return {
    kind: 'number-pictures',
    skillId,
    source: 'own',
    lines,
    pictures: shown.map((step) => pictureOf((steps[step] as PictureStoryStep).word)),
    order: steps.map((_, step) => shown.indexOf(step)),
  };
}
