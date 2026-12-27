// "Khung có mấy quả cam?": up to ten things, in rows, strewn, or in a ten-frame. Zero stands in
// an empty frame. The last tier types the number instead of choosing it.
import { randInt } from '../../learning/seeded-rng';
import { type Grade1Generator, NO_PROMPT } from '../grade1-item';
import type { Grade1Scene } from '../pictures/grade1-scenes';
import { countingHints, numberChoices, pickThing, thingParams } from './shared';

export const countToTen: Grade1Generator = (rng, tier) => {
  const thing = pickThing(rng);
  const count = tier === 1 ? (rng() < 0.15 ? 0 : randInt(rng, 5, 10)) : randInt(rng, 0, 10);
  const inFrame = count === 0 || rng() < 0.5;
  const scene: Grade1Scene = inFrame
    ? { kind: 'g1-ten-frame', thing, count }
    : {
        kind: 'g1-things-to-count',
        thing,
        count,
        layout: tier === 1 ? 'rows' : 'strewn',
        ...(tier === 1 ? {} : { seed: randInt(rng, 1, 1_000_000) }),
      };
  return {
    skillId: 'g1-count-to-10',
    tier,
    story: { key: inFrame ? 'howManyInFrame' : 'howMany', params: thingParams(thing) },
    steps: [
      tier === 3
        ? { kind: 'number', prompt: NO_PROMPT, answer: count }
        : { kind: 'choice', prompt: NO_PROMPT, options: numberChoices(rng, count) },
    ],
    work: [],
    scene,
    hints: [
      count === 0
        ? [{ key: 'lookEmptyFrame' }, { key: 'planNoneThere' }]
        : inFrame
          ? [{ key: 'lookFrame' }, { key: 'planFrameRows' }]
          : countingHints(thing),
    ],
  };
};
