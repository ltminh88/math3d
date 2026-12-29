// Picking words for a question: a target, and wrong answers near it — sharing its first sound,
// its rhyme, or differing only in tone — never a word the same picture can also be called.
import type { Rng } from '../learning/seeded-rng';
import { splitSyllable } from './syllable';
import type { VietWord } from './words-types';

export const pick = <T>(rng: Rng, values: readonly T[]): T =>
  values[Math.floor(rng() * values.length)] as T;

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

/** A word may stand as a wrong answer beside a target: near it, and not another name of its
 * picture, nor the same picture under another word. */
export function canStandBeside(target: VietWord, other: VietWord): boolean {
  if (other.word === target.word) return false;
  if (target.alsoCalled?.includes(other.word)) return false;
  if (other.alsoCalled?.includes(target.word)) return false;
  if (target.picture && other.picture === target.picture) return false;
  return nearWords(target.word, other.word);
}

/** Wrong answers for a target from a pool, drawn evenly so no word is wrong too often. */
export function wrongWords(
  rng: Rng,
  target: VietWord,
  pool: readonly VietWord[],
  count: number,
): VietWord[] {
  const candidates = pool.filter((other) => canStandBeside(target, other));
  return shuffled(rng, candidates).slice(0, count);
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
    ready = targets.filter(
      (target) => pool.filter((other) => canStandBeside(target, other)).length >= count,
    );
    READY_CACHE.set(key, ready);
  }
  return pick(rng, ready.length ? ready : targets);
}
