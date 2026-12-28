// "Bút chì nào dài hơn?": two or three things lying with their left ends in one line, so only the
// right ends have to be compared. Which things and lengths stand there is length-compare-forms.ts;
// here they get their colours, their buttons and their hints.
import { randInt } from '../../learning/seeded-rng';
import type { ChoiceOption } from '../../reasoning/reasoning-types';
import { wordsParam } from '../grade1-block-words';
import { type Grade1Generator, NO_PROMPT } from '../grade1-item';
import { askedCompare } from './length-compare-forms';
import type { LengthObject, LengthThingId } from './length-things';

const capital = (thing: LengthThingId): string => thing[0]?.toUpperCase() + thing.slice(1);

export const longerShorter: Grade1Generator = (rng, tier) => {
  const { things, lengths, ask, builds } = askedCompare(rng, tier);
  const sameKind = new Set(things).size < things.length;
  const oneColour = rng() < 0.25 ? randInt(rng, 0, 3) : null;
  const objects: readonly LengthObject[] = things.map((thing, i) => ({
    thing,
    length: lengths[i] as number,
    colour: oneColour ?? randInt(rng, 0, 3),
    ...(builds?.[i] ? { build: builds[i] } : {}),
  }));
  const right =
    ask === 'EqualToFirst'
      ? lengths.findIndex((length, i) => i > 0 && length === lengths[0])
      : lengths.every((length) => length === lengths[0])
        ? -1
        : lengths.indexOf(
            ask === 'Longer' || ask === 'Longest' ? Math.max(...lengths) : Math.min(...lengths),
          );
  const named = ask === 'EqualToFirst' ? objects.slice(1) : objects;
  const options: ChoiceOption[] = named.map((object, i) => {
    const at = ask === 'EqualToFirst' ? i + 1 : i;
    return {
      id: sameKind ? ('ABC'[at] as string) : object.thing,
      label: sameKind
        ? {
            key: 'pickLenThingLetter',
            params: {
              thing: wordsParam(`pickLen${capital(object.thing)}`),
              letter: 'ABC'[at] as string,
            },
          }
        : { key: `pickLen${capital(object.thing)}` },
      correct: at === right,
    };
  });
  if (objects.length === 2)
    options.push({ id: 'equal', label: { key: 'lenEqual' }, correct: right === -1 });
  const story = {
    key: `${sameKind ? 'same' : 'thing'}${ask}`,
    ...(sameKind || ask === 'EqualToFirst'
      ? {
          params: {
            thing: wordsParam(`len${capital(things[0] as LengthThingId)}`),
            ...(sameKind && ask === 'EqualToFirst'
              ? { other: wordsParam(`thanLen${capital(things[0] as LengthThingId)}`) }
              : {}),
          },
        }
      : {}),
  };
  return {
    skillId: 'g1-longer-shorter',
    tier,
    story,
    steps: [{ kind: 'choice', prompt: NO_PROMPT, options }],
    work: [],
    scene: { kind: 'g1-lengths-compare', objects },
    numbers: `lengths:${[...lengths].sort((a, b) => a - b).join('-')}`,
    hints: [
      [
        { key: 'lenLookLeftEnds' },
        { key: ask === 'EqualToFirst' ? 'lenPlanSameRightEnd' : 'lenPlanRightEnds' },
      ],
    ],
  };
};
