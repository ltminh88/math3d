// "Có mấy hình vuông?": a picture built of flat shapes, and the child counts one kind of them by
// touching every piece. First the answer is chosen among three numbers, later it is typed.
import { pick, type Rng, shuffle } from '../../learning/seeded-rng';
import type { ChoiceOption } from '../../reasoning/reasoning-types';
import { wordsParam } from '../grade1-block-words';
import { type Grade1Generator, type Grade1StepHints, NO_PROMPT } from '../grade1-item';
import { askedKinds, countOfKind, SHAPE_PICTURES } from './shape-pictures';

const shapeParam = (kind: string): string =>
  wordsParam(`shape${kind.replace(/^./, (c) => c.toUpperCase())}`);

/** One too few, one too many: the slips of a child counting pieces. */
function optionsOf(rng: Rng, count: number): ChoiceOption[] {
  const offered = count === 1 ? [1, 2, 3] : [count - 1, count, count + 1];
  return shuffle(
    rng,
    offered.map((n) => ({
      id: String(n),
      label: { key: 'n', params: { n } },
      correct: n === count,
    })),
  );
}

export const countShapes: Grade1Generator = (rng, tier) => {
  const picture = pick(rng, SHAPE_PICTURES);
  const asked = pick(rng, askedKinds(picture));
  const count = countOfKind(picture, asked);
  const hints: Grade1StepHints = [{ key: 'lookTouchPieces' }, { key: 'planOnlyAsked' }];
  return {
    skillId: 'g1-count-shapes',
    tier,
    story: { key: 'howManyShapes', params: { shape: shapeParam(asked) } },
    steps: [
      tier === 3
        ? { kind: 'number' as const, prompt: NO_PROMPT, answer: count }
        : { kind: 'choice' as const, prompt: NO_PROMPT, options: optionsOf(rng, count) },
    ],
    work: [],
    scene: {
      kind: 'g1-shape-picture' as const,
      picture: picture.id,
      asked,
      palette: Math.floor(rng() * 6),
      flipped: rng() < 0.5,
    },
    hints: [hints],
    numbers: `${picture.id}:${asked}`,
  };
};
