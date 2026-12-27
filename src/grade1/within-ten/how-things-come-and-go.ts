// How each thing of the pictures comes and goes, so that every story could happen: fish swim away,
// butterflies fly, somebody takes an apple out of the basket. Nobody gives or shares out animals.
import type { CountableThingId } from '../countable-things';

export type StoryWay =
  | 'perch'
  | 'fly'
  | 'float'
  | 'swim'
  | 'run'
  | 'drive'
  | 'basket'
  | 'toys'
  | 'vase';

/** Stars neither come nor go. */
export type StoryThing = Exclude<CountableThingId, 'star'>;

export const WAY_OF: Readonly<Record<StoryThing, StoryWay>> = {
  bird: 'perch',
  butterfly: 'fly',
  bee: 'fly',
  balloon: 'float',
  fish: 'swim',
  rabbit: 'run',
  cat: 'run',
  dog: 'run',
  car: 'drive',
  apple: 'basket',
  orange: 'basket',
  banana: 'basket',
  strawberry: 'basket',
  carrot: 'basket',
  ball: 'toys',
  flower: 'vase',
};

export const STORY_THINGS = Object.keys(WAY_OF) as readonly StoryThing[];

/** Names short enough to be said twice in one question of the card. */
export const SHORT_NAMED = STORY_THINGS.filter((thing) => thing !== 'car' && thing !== 'balloon');
