// What each animal in the U8 patterns and the own-written extra-book items clearly
// can and clearly can't do, as a child would judge it. A verb in neither list is
// unclear (a horse can swim, a bird
// can talk if it is a parrot) and is never offered as a wrong fill option.
import type { LookPatternSentence } from './look-patterns';

interface AnimalAbilities {
  readonly can: readonly string[];
  readonly cannot: readonly string[];
}

export const LOOK_U8_ANIMAL_ABILITIES: Readonly<Record<string, AnimalAbilities>> = {
  duck: { can: ['swim', 'walk'], cannot: ['climb', 'sing', 'talk'] },
  horse: { can: ['run', 'jump', 'walk'], cannot: ['fly', 'climb', 'sing', 'talk'] },
  pig: { can: ['run', 'walk'], cannot: ['fly', 'climb', 'sing', 'talk'] },
  sheep: { can: ['run', 'jump', 'walk'], cannot: ['fly', 'climb', 'sing', 'talk'] },
  goat: { can: ['climb', 'jump', 'run', 'walk'], cannot: ['fly', 'sing', 'talk'] },
  bird: { can: ['fly', 'sing', 'walk'], cannot: ['climb'] },
  chicken: { can: ['run', 'walk'], cannot: ['fly', 'swim', 'climb', 'sing', 'talk'] },
  rabbit: { can: ['jump', 'run', 'walk'], cannot: ['fly', 'climb', 'sing', 'talk'] },
  cow: { can: ['run', 'walk'], cannot: ['fly', 'climb', 'sing', 'talk'] },
  frog: { can: ['jump', 'swim'], cannot: ['fly', 'sing', 'talk'] },
  fish: { can: ['swim'], cannot: ['walk', 'run', 'jump', 'climb', 'sing', 'talk'] },
  dog: { can: ['run', 'jump', 'swim', 'walk'], cannot: ['fly', 'climb', 'sing', 'talk'] },
};

/** The animal and polarity of a U8 sentence: "A duck can't climb" or "Can a duck swim? — No, it can't." */
export function lookU8Claim(
  sentence: LookPatternSentence,
): { animal: string; positive: boolean } | undefined {
  const [first, second, third] = sentence.words;
  if (first === 'A' && (third === 'can' || third === "can't") && second) {
    return { animal: second, positive: third === 'can' };
  }
  if (first === 'Can' && second === 'a' && third) {
    return { animal: third, positive: !sentence.question.includes("can't") };
  }
  return undefined;
}

/** Whether `verb` makes the U8 sentence false, so it is safe as a wrong option. */
export function lookU8WrongOption(sentence: LookPatternSentence, verb: string): boolean {
  const claim = lookU8Claim(sentence);
  const abilities = claim && LOOK_U8_ANIMAL_ABILITIES[claim.animal];
  if (!claim || !abilities) return false;
  return (claim.positive ? abilities.cannot : abilities.can).includes(verb);
}
