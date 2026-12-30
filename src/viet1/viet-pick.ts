// Picking words for a question: a target, and wrong answers near it — sharing its first sound,
// its rhyme, or differing only in tone — never a word the same picture can also be called, and
// never a word read aloud the same as the right one in some region. The two spelling forms
// (picture-word-tone, fix-spelling) do not pick their wrong buttons here, so a button read
// the same may stand there: those questions ask how the word is written.
import type { Rng } from '../learning/seeded-rng';
import { sameSoundGroup } from './same-sound';
import { splitSyllable } from './syllable';
import { rhymesReadAlike } from './viet-rhyme-groups';
import type { VietWord } from './words-types';

export const pick = <T>(rng: Rng, values: readonly T[]): T =>
  values[Math.floor(rng() * values.length)] as T;

/** A target drawn mostly from the fresh subset when there is one: at least three quarters
 * of a stage's questions ask its new sounds, the rest review earlier ones. */
export function pickMostlyFresh<T>(rng: Rng, pool: readonly T[], fresh: readonly T[]): T {
  if (fresh.length && rng() < 0.8) return pick(rng, fresh);
  return pick(rng, pool);
}

export function shuffled<T>(rng: Rng, values: readonly T[]): T[] {
  const out = [...values];
  for (let at = out.length - 1; at > 0; at--) {
    const swap = Math.floor(rng() * (at + 1));
    [out[at], out[swap]] = [out[swap] as T, out[at] as T];
  }
  return out;
}

const HEAD_CACHE = new Map<string, ReturnType<typeof splitSyllable>>();

/** The first syllable of a word, split; every table word splits. */
export const headOf = (word: string) => {
  const head = word.split(' ')[0] as string;
  if (!HEAD_CACHE.has(head)) HEAD_CACHE.set(head, splitSyllable(head));
  return HEAD_CACHE.get(head);
};

/** Two words are near when they share a first sound or a rhyme (tone-only shares both). */
export function nearWords(a: string, b: string): boolean {
  const left = headOf(a);
  const right = headOf(b);
  return Boolean(left && right && (left.initial === right.initial || left.rhyme === right.rhyme));
}

/** Two different words read aloud the same somewhere in the country: first sounds from one
 * same-sound group, rhymes y and i read the same, and hỏi and ngã one tone in the south. */
export function soundAlike(a: string, b: string): boolean {
  if (a === b) return false;
  const left = a.split(' ');
  const right = b.split(' ');
  return (
    left.length === right.length &&
    left.every((syllable, at) => {
      const one = headOf(syllable);
      const two = headOf(right[at] as string);
      if (!one || !two) return false;
      const initial =
        one.initial === two.initial ||
        (sameSoundGroup(one.initial)?.includes(two.initial) ?? false);
      const rhyme =
        one.rhyme === two.rhyme ||
        (one.rhyme === 'y' && two.rhyme === 'i') ||
        (one.rhyme === 'i' && two.rhyme === 'y');
      const tone =
        one.tone === two.tone ||
        ((one.tone === 'hoi' || one.tone === 'nga') && (two.tone === 'hoi' || two.tone === 'nga'));
      return initial && rhyme && tone;
    })
  );
}

/** A syllable a wrong button joins to is no name of the picture, nor read aloud the
 * same as one: dà beside the bà picture sounds like già, one of its names. */
export function isNameOfPicture(joined: string, target: VietWord): boolean {
  return [target.word, ...(target.alsoCalled ?? [])].some(
    (name) => name === joined || soundAlike(name, joined),
  );
}

/** One name lies whole inside another, syllable by syllable: ô in ô tô, bay in máy bay.
 * Sharing letters is not enough — ba is no syllable of bàn. */
export function liesInside(one: string, other: string): boolean {
  if (!other.includes(' ')) return false;
  const inside = one.split(' ');
  const whole = other.split(' ');
  if (inside.length >= whole.length) return false;
  return whole.some(
    (_, at) =>
      at + inside.length <= whole.length &&
      inside.every((syllable, i) => whole[at + i] === syllable),
  );
}

const BESIDE_CACHE = new WeakMap<VietWord, WeakMap<VietWord, boolean>>();

/** A word may stand as a wrong answer beside a target: near it, not another name of its
 * picture, nor the same picture under another word, nor read aloud the same as it, and
 * neither word nor any name of either picture lies whole inside the other. */
export function canStandBeside(target: VietWord, other: VietWord): boolean {
  let byOther = BESIDE_CACHE.get(target);
  if (!byOther) {
    byOther = new WeakMap();
    BESIDE_CACHE.set(target, byOther);
  }
  const cached = byOther.get(other);
  if (cached !== undefined) return cached;
  const beside = besideUncached(target, other);
  byOther.set(other, beside);
  return beside;
}

function besideUncached(target: VietWord, other: VietWord): boolean {
  if (other.word === target.word) return false;
  // Asked first: it is the cheapest check, and it turns away nine words in ten.
  if (!nearWords(target.word, other.word)) return false;
  // Read aloud the same as the word or as any other name of either picture: a card giỏ
  // beside a vỏ sò picture still sounds like vỏ, one of its names.
  const targetNames = [target.word, ...(target.alsoCalled ?? [])];
  const otherNames = [other.word, ...(other.alsoCalled ?? [])];
  if (targetNames.some((name) => otherNames.some((otherName) => soundAlike(name, otherName))))
    return false;
  // Rhymes read the same in one region never stand beside each other either.
  const rhymesOf = (names: string[]): string[] =>
    names.flatMap((name) => name.split(' ').map((syllable) => headOf(syllable)?.rhyme ?? ''));
  if (
    rhymesOf(targetNames).some((rhyme) =>
      rhymesOf(otherNames).some((otherRhyme) => rhymesReadAlike(rhyme, otherRhyme)),
    )
  )
    return false;
  if (
    targetNames.some((name) =>
      otherNames.some((otherName) => liesInside(name, otherName) || liesInside(otherName, name)),
    )
  )
    return false;
  if (target.alsoCalled?.includes(other.word)) return false;
  if (other.alsoCalled?.includes(target.word)) return false;
  return !(target.picture && other.picture === target.picture);
}

/** Wrong answers for a target from a pool: near it, and no two sharing one picture, so a
 * question never shows the same picture twice. */
export function wrongWords(
  rng: Rng,
  target: VietWord,
  pool: readonly VietWord[],
  count: number,
): VietWord[] {
  const candidates = pool.filter((other) => canStandBeside(target, other));
  const chosen: VietWord[] = [];
  const pictures = new Set<string>();
  for (const other of shuffled(rng, candidates)) {
    if (chosen.length >= count) break;
    if (other.picture && pictures.has(other.picture)) continue;
    if (other.picture) pictures.add(other.picture);
    chosen.push(other);
  }
  return chosen;
}

/** A target that has at least `count` wrong answers beside it in the pool. */
const READY_CACHE = new Map<string, VietWord[]>();

export function pickTarget(
  rng: Rng,
  targets: readonly VietWord[],
  pool: readonly VietWord[],
  count: number,
): VietWord {
  const key = `${count}|${targets.map((w) => w.word).join(',')}|${pool.map((w) => w.word).join(',')}`;
  let ready = READY_CACHE.get(key);
  if (!ready) {
    ready = targets.filter((target) => {
      const pictures = new Set<string>();
      let unpictured = 0;
      return pool.some((other) => {
        if (!canStandBeside(target, other)) return false;
        if (other.picture) pictures.add(other.picture);
        else unpictured++;
        return pictures.size + unpictured >= count;
      });
    });
    READY_CACHE.set(key, ready);
  }
  return pick(rng, ready.length ? ready : targets);
}
