// Shared helpers for the per-kind item generators (Phase 1B, pure; 2A banks;
// Phase 4 Look banks): word pools, letter choices, pattern sentences.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { CEC_REVIEW_SENTENCES } from '../../content/cec-review-sentences';
import { LOOK_PATTERN_SENTENCES, type LookPatternSentence } from '../../content/look/look-patterns';
import {
  LOOK_PATTERN_QUESTION_SENTENCES,
  LOOK_STARTER_PATTERN_SENTENCES,
} from '../../content/look/look-patterns-questions';
import { phonicsInitialPool, phonicsShortVowelPool } from '../../content/look/look-phonics';
import { LOOK_SKILL_WORDS } from '../../content/look/look-units';
import { isLookWbUnit, lookWbFirstLetterPool } from '../../content/look-wb/look-wb-item-rules';
import { ENGLISH_PATTERN_SENTENCES } from '../../content/patterns';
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
 * serves only its own unit's words; a Look phonics skill serves its own key
 * words for the unit's stage (a workbook stage: its own units' clearly pictured
 * words). The schema test checks every pool has enough
 * words; an empty pool is a content bug.
 */
export function poolFor(skillId: EnglishSkillId, unit: EnglishUnit): EnglishWord[] {
  if (skillId.startsWith('en-look-')) {
    if (skillId === 'en-look-phonics-initial') {
      return isLookWbUnit(unit) ? lookWbFirstLetterPool(unit) : phonicsInitialPool(unit.stage);
    }
    if (skillId === 'en-look-phonics-short-vowels') return phonicsShortVowelPool(unit.stage);
    const words = LOOK_SKILL_WORDS[skillId];
    if (!words) return [...unit.words];
    const names = new Set(words.map((w) => w.word));
    return unit.words.filter((w) => names.has(w.word));
  }
  if (skillId.startsWith('en-topic-')) {
    const topic = skillId.slice('en-topic-'.length);
    const names = new Set(ENGLISH_TOPIC_WORDS[topic as keyof typeof ENGLISH_TOPIC_WORDS] ?? []);
    return unit.words.filter((w) => names.has(w.word));
  }
  const range = blockRange(skillId);
  if (!range) return [...unit.words];
  const [start, end] = range;
  return unit.words.filter((w) => (w.word[0] as string) >= start && (w.word[0] as string) <= end);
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
  return shuffle(rng, [answer, ...shuffle(rng, others).slice(0, count)]);
}

/**
 * A pattern sentence from the 2A bank: the sentence itself is the item, its
 * last word is the fill-pattern blank. Distractors are the last words of the
 * pattern's other sentences (same slot, same kind of word). what-is pairs its
 * answer sentence with the displayed question ("What is this?" on even
 * sentences, "What is that?" on odd ones); other patterns have no question.
 */
export function patternWords(
  skillId: EnglishSkillId,
  rng: Rng,
  opts?: { unit?: EnglishUnit; kind?: 'fill-pattern' | 'order-words' },
): { words: string[]; keyWord: string; siblings: string[]; question?: string } {
  // Look patterns (Phase 4): one bank per unit, each sentence carrying its
  // own question prompt; the blank is the sentence's last word. 2B adds a
  // question-form bank per unit (`-pattern-questions`) and a Starter
  // "How are you?" bank (`en-look-starter-pattern`).
  const lookSentences = ((): readonly LookPatternSentence[] | undefined => {
    const questionMatch = /^en-look-u(\d+)-pattern-questions$/.exec(skillId);
    if (questionMatch) {
      return LOOK_PATTERN_QUESTION_SENTENCES[Number(questionMatch[1]) as number];
    }
    if (skillId === 'en-look-starter-pattern') return LOOK_STARTER_PATTERN_SENTENCES;
    const lookMatch = /^en-look-u(\d+)-pattern$/.exec(skillId);
    if (lookMatch) return LOOK_PATTERN_SENTENCES[Number(lookMatch[1]) as number];
    return undefined;
  })();
  if (lookSentences) {
    if (lookSentences.length === 0) {
      throw new Error(`generateItem: no sentence bank for ${skillId}`);
    }
    const picked = pick(rng, [...lookSentences]) as LookPatternSentence;
    const words = [...picked.words];
    const keyWord = words[words.length - 1] as string;
    const siblings = [
      ...new Set(
        lookSentences
          .map((s) => s.words[s.words.length - 1] as string)
          .filter((w) => w !== keyWord),
      ),
    ];
    return { words, keyWord, siblings, question: picked.question };
  }
  // R277: at a CEC review stage the pattern skills drill the review bank,
  // not the 2A patterns — fill-pattern takes how-many / i-am (the blank is
  // the last word, as always), order-words takes the o-clock sentences (4
  // words, one tile each). No blank-index support for o-clock (YAGNI).
  // `en-pattern-what-is` is exempt: the review bank has no what-is
  // template, and a what-is item must carry its this/that question
  // (content-schema pins it), so it keeps its 2A bank at every stage.
  // Look pattern skills never reach this branch: their ids start with
  // 'en-look-', not 'en-pattern-'.
  if (
    opts?.unit?.kind === 'review' &&
    skillId.startsWith('en-pattern-') &&
    skillId !== 'en-pattern-what-is'
  ) {
    if (opts.kind === 'order-words') {
      const picked = pick(rng, [...CEC_REVIEW_SENTENCES['o-clock']]);
      const words = [...(picked as readonly string[])];
      return { words, keyWord: words[words.length - 1] as string, siblings: [] };
    }
    const template = pick(rng, ['how-many', 'i-am'] as const);
    const sentences = CEC_REVIEW_SENTENCES[template];
    const picked = pick(rng, [...sentences]);
    const words = [...(picked as readonly string[])];
    const keyWord = words[words.length - 1] as string;
    const siblings = [
      ...new Set(sentences.map((s) => s[s.length - 1] as string).filter((w) => w !== keyWord)),
    ];
    return { words, keyWord, siblings };
  }
  const pattern = skillId.slice('en-pattern-'.length);
  const sentences = ENGLISH_PATTERN_SENTENCES[pattern as keyof typeof ENGLISH_PATTERN_SENTENCES];
  if (!sentences || sentences.length === 0) {
    throw new Error(`generateItem: no sentence bank for ${skillId}`);
  }
  const picked = pick(rng, [...sentences]);
  const words = [...(picked as readonly string[])];
  const keyWord = words[words.length - 1] as string;
  const siblings = sentences.map((s) => s[s.length - 1] as string).filter((w) => w !== keyWord);
  if (pattern !== 'what-is') return { words, keyWord, siblings: [...new Set(siblings)] };
  const index = sentences.indexOf(picked);
  const question = index % 2 === 0 ? 'What is this?' : 'What is that?';
  return { words, keyWord, siblings: [...new Set(siblings)], question };
}
