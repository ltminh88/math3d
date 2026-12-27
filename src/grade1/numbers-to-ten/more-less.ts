// "Hàng nào nhiều quả táo hơn?": two rows to compare. The buttons carry a sign as well as words,
// for a child who cannot read yet. The last tier spreads one row wide, so the longer row is not
// always the one with more.
import { randInt } from '../../learning/seeded-rng';
import type { ChoiceOption } from '../../reasoning/reasoning-types';
import { type Grade1Generator, NO_PROMPT } from '../grade1-item';
import { pickThing } from './shared';

const rowOptions = (top: number, bottom: number, fewer: boolean): ChoiceOption[] => [
  { id: 'top', label: { key: 'topRow' }, correct: fewer ? top < bottom : top > bottom },
  { id: 'bottom', label: { key: 'bottomRow' }, correct: fewer ? bottom < top : bottom > top },
  { id: 'same', label: { key: 'rowsSame' }, correct: top === bottom },
];

export const moreLess: Grade1Generator = (rng, tier) => {
  const thing = pickThing(rng);
  const most = tier === 2 ? 7 : 5;
  const top = randInt(rng, 1, most);
  // The first tier keeps the rows clearly apart, or the same; later they may differ by one.
  const apart = tier === 1 ? [0, 2, 3, -2, -3] : [0, 1, -1, 2, -2];
  const choices = apart.filter((d) => top + d >= 1 && top + d <= most);
  const bottom = top + (choices[randInt(rng, 0, choices.length - 1)] as number);
  const bottomThing = tier === 1 ? thing : pickThing(rng);
  const sparse = tier === 3 ? (rng() < 0.5 ? ('top' as const) : ('bottom' as const)) : undefined;
  const fewer = tier > 1 && rng() < 0.5;
  return {
    skillId: 'g1-more-less',
    tier,
    story: { key: fewer ? 'whichRowFewer' : 'whichRowMore' },
    steps: [{ kind: 'choice', prompt: NO_PROMPT, options: rowOptions(top, bottom, fewer) }],
    work: [],
    scene: {
      kind: 'g1-two-rows',
      thing,
      ...(bottomThing === thing ? {} : { bottomThing }),
      top,
      bottom,
      ...(sparse ? { sparse } : {}),
    },
    hints: [[{ key: 'lookCountRows' }, { key: fewer ? 'planPairUpFewer' : 'planPairUp' }]],
    numbers: `${top}…${bottom}${fewer ? 'fewer' : 'more'}`,
  };
};
