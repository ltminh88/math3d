// The sentence a pattern skill drills (2A banks, Phase 4 Look banks, the CEC review bank): its
// words, the blank word, the blank's siblings and the question it answers.
import { pick, type Rng } from '../../../learning/seeded-rng';
import { CEC_REVIEW_SENTENCES } from '../../content/cec-review-sentences';
import { LOOK_PATTERN_SENTENCES, type LookPatternSentence } from '../../content/look/look-patterns';
import {
  LOOK_PATTERN_QUESTION_SENTENCES,
  LOOK_STARTER_PATTERN_SENTENCES,
} from '../../content/look/look-patterns-questions';
import { lookU8Claim, lookU8WrongOption } from '../../content/look/look-u8-animal-abilities';
import { ENGLISH_PATTERN_SENTENCES } from '../../content/patterns';
import type { EnglishSkillId, EnglishUnit } from '../../english-types';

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
    ].filter((w) => !lookU8Claim(picked) || lookU8WrongOption(picked, w));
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
