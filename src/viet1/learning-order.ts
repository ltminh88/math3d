// The order grade-1 Vietnamese meets its first sounds, rhymes and tones, stage by stage. A
// stage may ask only about sounds learned by that stage, distractors included.
import { STAGE_SOUNDS } from './stage-sounds';
import { TONES, type Tone } from './syllable';

export { STAGE_SOUNDS } from './stage-sounds';

export interface LearnedSounds {
  readonly initials: ReadonlySet<string>;
  readonly rhymes: ReadonlySet<string>;
  readonly tones: ReadonlySet<Tone>;
}

/** Every sound learned by the end of a stage. All six tones come in stage 1. */
export function learnedBy(stageNumber: number): LearnedSounds {
  const initials = new Set<string>(['']);
  const rhymes = new Set<string>();
  for (const sounds of STAGE_SOUNDS) {
    if (sounds.stage > stageNumber) break;
    for (const initial of sounds.initials) initials.add(initial);
    for (const rhyme of sounds.rhymes) rhymes.add(rhyme);
  }
  return { initials, rhymes, tones: new Set(TONES) };
}

/** The rhymes stages `from` to `to` add, from the learning order, never a copied list. */
export function rhymesOfStages(from: number, to: number): ReadonlySet<string> {
  const before = learnedBy(from - 1).rhymes;
  return new Set([...learnedBy(to).rhymes].filter((rhyme) => !before.has(rhyme)));
}
