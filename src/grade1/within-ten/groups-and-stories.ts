// Adding and taking away with a picture to count: two groups put together, things that go away, and
// short stories of both. First the child finds the number, later also the sum that says the same.
import { pick, type Rng, randInt } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import type { PromptRef, ReasoningStep } from '../../reasoning/reasoning-types';
import { counterParam, thingParam } from '../countable-things';
import { type Grade1Generator, type Grade1Item, NO_PROMPT } from '../grade1-item';
import type { Grade1Scene } from '../pictures/grade1-scenes';
import { SHORT_NAMED, STORY_THINGS, type StoryThing, WAY_OF } from './how-things-come-and-go';
import { type PairWithin, someGoing, twoGroups } from './pairs-within-ten';
import { numbersToChoose, type Sign, sumsToChoose, worthOf } from './which-answers-to-offer';

/** What the child gives: a number out of three, a typed number, or the sum itself. */
type Form = 'choose' | 'type' | 'sum';

interface Asked {
  readonly thing: StoryThing;
  readonly pair: PairWithin;
  readonly sign: Sign;
  readonly form: Form;
}

/** The smallest number of things in all: later questions are about more of them. */
const FROM: Readonly<Record<SkillTier, number>> = { 1: 3, 2: 4, 3: 6 };

/** Hints for the number and for the sum, each: where to look, then how to go about it. */
const HINTS: Readonly<Record<Sign, Readonly<Record<'number' | 'sum', readonly [string, string]>>>> =
  {
    '+': {
      number: ['lookBothGroups', 'planCountOnward'],
      sum: ['lookEachGroup', 'planJoinIsPlus'],
    },
    '−': {
      number: ['lookWhichAreGone', 'planCountStaying'],
      sum: ['lookStartAndGone', 'planTakeIsMinus'],
    },
  };

function pictureOf(rng: Rng, tier: SkillTier, { thing, pair, sign }: Asked): Grade1Scene {
  const strewn = tier === 1 ? {} : { seed: randInt(rng, 1, 1_000_000) };
  return sign === '+'
    ? { kind: 'g1-two-groups', thing, first: pair.a, second: pair.b, mode: 'join', ...strewn }
    : { kind: 'g1-take-away', thing, count: pair.a, taken: pair.b, ...strewn };
}

function stepOf(rng: Rng, { pair, sign, form }: Asked): ReasoningStep {
  if (form === 'type') return { kind: 'number', prompt: NO_PROMPT, answer: worthOf(pair, sign) };
  const offer = form === 'sum' ? sumsToChoose : numbersToChoose;
  return { kind: 'choice', prompt: NO_PROMPT, options: offer(rng, pair, sign) };
}

/** Two groups are the same two whichever stands first. */
const numbersOf = ({ pair: { a, b }, sign }: Asked): string =>
  sign === '+' ? `${Math.min(a, b)}+${Math.max(a, b)}` : `${a}−${b}`;

function item(
  rng: Rng,
  tier: SkillTier,
  skillId: string,
  asked: Asked,
  words: { readonly story: string; readonly hints?: readonly [string, string] },
): Grade1Item {
  const { thing, pair, sign, form } = asked;
  const params = { thing: thingParam(thing), counter: counterParam(thing) };
  const [look, askedPlan] = words.hints ?? HINTS[sign][form === 'sum' ? 'sum' : 'number'];
  // "Count only the ones that are left" says nothing when none are left.
  const plan = sign === '−' && pair.a === pair.b && form !== 'sum' ? 'planNoneStaying' : askedPlan;
  const hint = (key: string): PromptRef => ({ key, params });
  return {
    skillId,
    tier,
    // The question about the picture alone names no numbers: the child reads them off the picture.
    story:
      words.story === WHICH_SUM
        ? { key: words.story }
        : { key: words.story, params: { ...params, a: pair.a, b: pair.b } },
    steps: [stepOf(rng, asked)],
    work: [],
    scene: pictureOf(rng, tier, asked),
    hints: [[hint(look), hint(plan)]],
    numbers: numbersOf(asked),
    rare: sign === '−' && pair.a === pair.b,
  };
}

const WHICH_SUM = 'whichSumPicture';

const formAt = (rng: Rng, tier: SkillTier): Form =>
  tier === 1 ? 'choose' : pick(rng, ['type', 'sum'] as const);

/** "Gộp 3 con cá và 2 con cá: có mấy con?" */
export const joinGroups: Grade1Generator = (rng, tier) => {
  const asked: Asked = {
    thing: pick(rng, SHORT_NAMED),
    pair: twoGroups(rng, 1, FROM[tier]),
    sign: '+',
    form: formAt(rng, tier),
  };
  return item(rng, tier, 'g1-join-groups', asked, {
    story: asked.form === 'sum' ? WHICH_SUM : 'joinGroups',
  });
};

/** "Có 7 con cá, bơi đi 2 con. Còn mấy con?" */
export const takeSomeAway: Grade1Generator = (rng, tier) => {
  const asked: Asked = {
    thing: pick(rng, STORY_THINGS),
    pair: someGoing(rng, FROM[tier]),
    sign: '−',
    form: formAt(rng, tier),
  };
  const way = WAY_OF[asked.thing];
  return item(rng, tier, 'g1-take-some-away', asked, {
    story: asked.form === 'sum' ? `${way}Sum` : `${way}Left`,
  });
};

/** A story of things that come or go; later also a picture alone, for which the child finds the sum. */
export const pictureStory: Grade1Generator = (rng, tier) => {
  const sign: Sign = rng() < 0.5 ? '+' : '−';
  const thing = pick(rng, STORY_THINGS);
  // "There was one butterfly, and three more came" is told more simply with a few to begin with.
  const pair = sign === '+' ? twoGroups(rng, 2, FROM[tier]) : someGoing(rng, FROM[tier]);
  const pictureOnly = tier > 1 && rng() < (tier === 2 ? 0.5 : 0.6);
  const asked: Asked = { thing, pair, sign, form: pictureOnly ? 'sum' : 'type' };
  if (pictureOnly) return item(rng, tier, 'g1-picture-story', asked, { story: WHICH_SUM });
  const [story, plan] =
    sign === '+' ? (['More', 'planMoreIsPlus'] as const) : (['Fewer', 'planFewerIsMinus'] as const);
  return item(rng, tier, 'g1-picture-story', asked, {
    story: `${WAY_OF[thing]}${story}`,
    hints: ['lookMoreOrFewer', plan],
  });
};
