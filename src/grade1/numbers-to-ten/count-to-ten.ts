// "Khung có mấy quả cam?": up to ten things, in rows, strewn, or in a ten-frame. Zero stands in
// an empty frame. The last tier types the number instead of choosing it.
import { randInt, shuffle } from '../../learning/seeded-rng';
import { COUNTABLE_THINGS } from '../countable-things';
import { type Grade1Generator, NO_PROMPT } from '../grade1-item';
import type { Grade1Scene } from '../pictures/grade1-scenes';
import { countingHints, numberChoices, pickThing, thingParams } from './shared';

export const countToTen: Grade1Generator = (rng, tier) => {
  const thing = pickThing(rng);
  // Later tiers also ask the other way: which picture has exactly this many?
  if (tier > 1 && rng() < 0.3) {
    const count = randInt(rng, 6, 9);
    const wrong = shuffle(
      rng,
      [count - 2, count - 1, count + 1, count + 2].filter((n) => n >= 1 && n <= 10),
    ).slice(0, 2);
    const picture = COUNTABLE_THINGS[thing].picture;
    return {
      skillId: 'g1-count-to-10',
      tier,
      story: { key: 'whichPictureHas', params: { count, thing: thingParams(thing).thing } },
      steps: [
        {
          kind: 'choice',
          prompt: NO_PROMPT,
          options: shuffle(
            rng,
            [count, ...wrong].map((n) => ({
              id: String(n),
              label: {
                key: 'picturesOf',
                params: {
                  pictures: Array.from({ length: n }, () => picture)
                    .reduce<string[]>(
                      (rows, one, i) =>
                        i % 5 === 0
                          ? [...rows, one]
                          : [...rows.slice(0, -1), `${rows.at(-1)} ${one}`],
                      [],
                    )
                    .join('\n'),
                },
              },
              correct: n === count,
            })),
          ),
        },
      ],
      work: [],
      hints: [[{ key: 'lookCountEachPicture' }, { key: 'planPictureCount' }]],
      numbers: `${thing}:${count}`,
    };
  }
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
    numbers: `${thing}:${count}`,
    // The empty frame is worth meeting once in a run, not again and again.
    ...(tier === 1 && count === 0 ? { rare: true } : {}),
    hints: [
      count === 0
        ? [{ key: 'lookEmptyFrame' }, { key: 'planNoneThere' }]
        : inFrame
          ? [{ key: 'lookFrame' }, { key: 'planFrameRows' }]
          : countingHints(thing),
    ],
  };
};
