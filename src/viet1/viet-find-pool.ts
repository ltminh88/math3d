// What "find the syllable with …" may ask at one stage: the words that can be the right
// answer and the wrong words that may stand beside one. Worked out once for each word
// table, stage and kind, because every word is held against every other one.
import { INITIAL_SPOKEN, sameSoundGroup } from './same-sound';
import { STAGE_SOUNDS } from './stage-sounds';
import { TONE_NAMES, type Tone } from './syllable';
import { single } from './viet-forms';
import type { VietKind } from './viet-item';
import { headOf } from './viet-pick';
import { rhymesReadAlike } from './viet-rhyme-groups';
import { type VietWord, WORDS_BY_STAGE } from './words';

type Head = NonNullable<ReturnType<typeof headOf>>;

export interface FindPool {
  /** The words that can be asked, and those of them that ask something new to the stage. */
  readonly ready: readonly VietWord[];
  readonly fresh: readonly VietWord[];
  /** The first sound, rhyme or tone asked about when this word is the right answer. */
  readonly askedOf: (target: VietWord) => string;
  readonly wrongFor: (target: VietWord) => VietWord[];
}

const PLAIN_RHYME = /^[aeiouy]+$/;

/** The right word never is the thing asked about, printed or read aloud: asking for the
 * sound b must not be answered by the word the speaker just read for b, asking for a rhyme
 * not by that rhyme standing alone, asking for a tone not by its name. */
const spokenForms = (kind: VietKind, asked: string): readonly string[] =>
  kind === 'find-initial'
    ? [asked, INITIAL_SPOKEN[asked] ?? '']
    : kind === 'find-rhyme'
      ? [asked]
      : [TONE_NAMES[asked as Tone]];

function makePool(stage: number, kind: VietKind, table: readonly VietWord[]): FindPool {
  // From stage 9 find-rhyme takes two-syllable words too, pictured or not: some of
  // their rhymes stand in no single pictured word. The other kinds stay one syllable.
  const all = kind === 'find-rhyme' && stage >= 9 ? table : single(table);
  // A word with no first sound is never asked about its first sound, and never stands as a
  // wrong answer there either: the question would name no sound at all.
  const eligible = all.filter((word) => {
    const head = headOf(word.word);
    if (kind === 'find-initial') return head?.initial !== '';
    return kind !== 'find-tone' || PLAIN_RHYME.test(head?.rhyme ?? '');
  });
  const heads = new Map(
    eligible.map((word) => [word, word.word.split(' ').map((one) => headOf(one) as Head)]),
  );
  const headsOf = (word: VietWord): Head[] => heads.get(word) as Head[];
  const freshRhymes = new Set(STAGE_SOUNDS[stage - 1]?.rhymes ?? []);

  /** For a rhyme, a fresh one of the stage when the word has it. */
  const askedOf = (target: VietWord): string => {
    const syllables = headsOf(target);
    const first = syllables[0] as Head;
    if (kind === 'find-initial') return first.initial;
    if (kind === 'find-tone') return first.tone;
    return (syllables.find((head) => freshRhymes.has(head.rhyme)) ?? first).rhyme;
  };
  /** A wrong word carries the asked thing in no syllable, nor a rhyme read the same. */
  const carries = (word: VietWord, asked: string): boolean =>
    headsOf(word).some((head) =>
      kind === 'find-rhyme'
        ? head.rhyme === asked || rhymesReadAlike(head.rhyme, asked)
        : (kind === 'find-initial' ? head.initial : head.tone) === asked,
    );
  const near = (target: VietWord, other: VietWord): boolean =>
    headsOf(other).some((one) =>
      headsOf(target).some((two) => one.initial === two.initial || one.rhyme === two.rhyme),
    );
  const standsBeside = (target: VietWord): ((other: VietWord) => boolean) => {
    const asked = askedOf(target);
    const group = kind === 'find-initial' ? sameSoundGroup(asked) : undefined;
    return (other) =>
      other.word !== target.word &&
      near(target, other) &&
      !carries(other, asked) &&
      !group?.includes((headsOf(other)[0] as Head).initial) &&
      !target.alsoCalled?.includes(other.word) &&
      !other.alsoCalled?.includes(target.word);
  };

  const ready = eligible.filter((target) => {
    if (spokenForms(kind, askedOf(target)).includes(target.word)) return false;
    const fits = standsBeside(target);
    let count = 0;
    return eligible.some((other) => fits(other) && ++count === 2);
  });
  const own = WORDS_BY_STAGE[stage] ?? [];
  return {
    ready,
    fresh: ready.filter((word) => own.includes(word) || freshRhymes.has(askedOf(word))),
    askedOf,
    wrongFor: (target) => eligible.filter(standsBeside(target)),
  };
}

const POOLS = new WeakMap<readonly VietWord[], Map<string, FindPool>>();

export function findPool(stage: number, kind: VietKind, table: readonly VietWord[]): FindPool {
  const byKind = POOLS.get(table) ?? new Map<string, FindPool>();
  POOLS.set(table, byKind);
  const key = `${stage}|${kind}`;
  const pool = byKind.get(key) ?? makePool(stage, kind, table);
  byKind.set(key, pool);
  return pool;
}
