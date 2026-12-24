// Shared helpers for the per-kind item generators (Phase 1B, pure; Phase 4 Look banks): word
// pools and letter choices. Pattern sentences are in pattern-sentence-words.ts.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { picturesLookAlike } from '../../content/cec-look-alike-pictures';
import { phonicsInitialPool, phonicsShortVowelPool } from '../../content/look/look-phonics';
import { LOOK_SKILL_WORDS } from '../../content/look/look-units';
import { contentStageOf } from '../../content/look-ex/look-ex-stage-table';
import {
  lookWbBoardWords,
  lookWbFirstLetterPool,
} from '../../content/look-wb/look-wb-clear-pictures';
import { isWorkbookLikeUnit } from '../../content/look-wb/look-wb-item-rules';
import { ENGLISH_TOPIC_WORDS } from '../../content/topics';
import type { EnglishSkillId, EnglishUnit, EnglishWord } from '../../english-types';

/** Letters children mix up: b/d and p/q look alike. */
export const CONFUSABLE_LETTER: Readonly<Record<string, string>> = {
  b: 'd',
  d: 'b',
  p: 'q',
  q: 'p',
};

export const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

function blockRange(skillId: EnglishSkillId): [string, string] | null {
  const match = /en-(?:letters|sounds|words)-([a-z])-([a-z])$/.exec(skillId);
  if (!match) return null;
  return [match[1] as string, match[2] as string];
}

export function blockLetters(skillId: EnglishSkillId): string[] {
  const range = blockRange(skillId);
  if (!range) return ALPHABET.split('');
  const start = ALPHABET.indexOf(range[0]);
  const end = ALPHABET.indexOf(range[1]);
  return ALPHABET.slice(start, end + 1).split('');
}

/**
 * The words a skill may serve: a topic skill serves only its topic's words;
 * a block skill serves only words starting in its block. A Look words skill
 * serves only its own unit's words (on a workbook board, only those whose
 * picture shows the word); a Look phonics skill serves its own key words for
 * the unit's stage (a workbook stage: its first-letter pool). The schema test
 * checks every pool has enough words; an empty pool is a content bug.
 */
export function poolFor(skillId: EnglishSkillId, unit: EnglishUnit): EnglishWord[] {
  if (skillId.startsWith('en-look-')) {
    if (skillId === 'en-look-phonics-initial') {
      return isWorkbookLikeUnit(unit)
        ? lookWbFirstLetterPool({ stage: contentStageOf(unit) })
        : phonicsInitialPool(unit.stage);
    }
    if (skillId === 'en-look-phonics-short-vowels') return phonicsShortVowelPool(unit.stage);
    const words = LOOK_SKILL_WORDS[skillId];
    if (!words) return [...unit.words];
    const names = new Set(words.map((w) => w.word));
    const own = unit.words.filter((w) => names.has(w.word));
    return isWorkbookLikeUnit(unit) ? lookWbBoardWords(skillId, own) : own;
  }
  if (skillId.startsWith('en-topic-')) {
    const topic = skillId.slice('en-topic-'.length);
    const names = new Set(ENGLISH_TOPIC_WORDS[topic as keyof typeof ENGLISH_TOPIC_WORDS] ?? []);
    return unit.words.filter((w) => names.has(w.word));
  }
  const range = blockRange(skillId);
  if (!range) return [...unit.words];
  const [start, end] = range;
  // The X stage drills words containing x (box, fox, taxi…), which start
  // outside u–x, so that block also takes any stage word with an x in it.
  // First-letter questions filter back to u–x starts (letter-pick-item).
  return unit.words.filter(
    (w) =>
      ((w.word[0] as string) >= start && (w.word[0] as string) <= end) ||
      (start === 'u' && end === 'x' && w.word.includes('x')),
  );
}

export function pickWord(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): EnglishWord {
  const pool = poolFor(skillId, unit);
  if (pool.length === 0) throw new Error(`generateItem: empty word pool for ${skillId}`);
  return pick(rng, pool);
}

/**
 * Single-word words only: phrases ("eat breakfast") never serve a letter-pick
 * round — a child must not learn a phrase as "the E word" (R241). The
 * listen-pick-picture pool keeps phrases, so the filter lives here, not in
 * `poolFor`; 3B's same-initial-sound generator should use this too.
 */
export function pickSingleWord(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): EnglishWord {
  const pool = poolFor(skillId, unit).filter((w) => !w.word.includes(' '));
  if (pool.length === 0) throw new Error(`generateItem: empty single-word pool for ${skillId}`);
  return pick(rng, pool);
}

export function letterChoices(answer: string, tier: SkillTier, pool: string[], rng: Rng): string[] {
  const count = tier === 1 ? 3 : 4;
  const picked = new Set<string>([answer]);
  if (tier >= 2 && CONFUSABLE_LETTER[answer]) picked.add(CONFUSABLE_LETTER[answer] as string);
  for (const letter of shuffle(rng, pool)) {
    if (picked.size >= count) break;
    picked.add(letter);
  }
  for (const letter of shuffle(rng, ALPHABET.split(''))) {
    if (picked.size >= count) break;
    picked.add(letter);
  }
  return shuffle(rng, [...picked]);
}

/**
 * The first `count` words whose pictures a child can tell apart, from each other and from `taken`.
 * A pool too small for that fills up with the words passed over.
 */
export function firstToldApart(
  words: readonly EnglishWord[],
  count: number,
  taken: readonly EnglishWord[] = [],
): EnglishWord[] {
  const chosen: EnglishWord[] = [];
  const passedOver: EnglishWord[] = [];
  for (const word of words) {
    const alike = [...taken, ...chosen].some((other) => picturesLookAlike(word.word, other.word));
    (alike ? passedOver : chosen).push(word);
  }
  return [...chosen, ...passedOver].slice(0, count);
}

export function choiceWords(
  answer: EnglishWord,
  count: number,
  pool: EnglishWord[],
  rng: Rng,
): EnglishWord[] {
  const others = pool.filter((w) => w.word !== answer.word);
  if (others.length < count) {
    throw new Error(`generateItem: need ${count + 1} words, pool has ${pool.length}`);
  }
  return shuffle(rng, [answer, ...firstToldApart(shuffle(rng, others), count, [answer])]);
}
