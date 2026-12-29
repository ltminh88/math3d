// Questions of stages 1–4 built from the word lists: a picture to name, a syllable to build from
// three cards, a tone to find, a spelling to fix. Every distractor is a slip a child makes —
// a near first sound, a near rhyme, a missing or wrong tone — and every syllable in a question,
// distractors included, is learned by that stage.
import { joinSyllable, splitSyllable, TONES, type Tone, withoutTone } from './syllable';
import { STAGE1_WORDS, STAGE2_WORDS, STAGE3_WORDS, STAGE4_WORDS, type VietWord } from './words';

export type VietKind =
  | 'picture-word'
  | 'word-picture'
  | 'build'
  | 'tone-name'
  | 'initial-name'
  | 'rhyme-name'
  | 'match'
  | 'fill-initial'
  | 'listen-picture'
  | 'fix-spelling'
  | 'find-sound'
  | 'order'
  | 'true-false';

export interface VietQuestion {
  readonly id: string;
  readonly stage: number;
  readonly tier: 1 | 2 | 3;
  readonly kind: VietKind;
  /** What the child is asked, in words; the content itself stands in the fields below. */
  readonly prompt: string;
  /** The word the question is about, when there is one. */
  readonly word?: string;
  readonly picture?: string;
  /** The word read aloud, for a listening question. */
  readonly spoken?: string;
  readonly needsVoice?: boolean;
  readonly options: readonly string[];
  /** Pictures standing in place of the option words, where the options are pictures. */
  readonly optionPictures?: readonly string[];
  readonly answer: number;
  readonly build?: {
    readonly initial: string;
    readonly rhyme: string;
    readonly tone: Tone;
    readonly initials: readonly string[];
    readonly rhymes: readonly string[];
    readonly tones: readonly Tone[];
  };
  readonly pairs?: readonly (readonly [string, string])[];
  readonly tiles?: readonly string[];
  /** Where to look, then how to go about it. Never the answer. */
  readonly hints?: readonly [string, string];
}

const WORDS: Readonly<Record<number, readonly VietWord[]>> = {
  1: STAGE1_WORDS,
  2: STAGE2_WORDS,
  3: STAGE3_WORDS,
  4: STAGE4_WORDS,
};

const firstSyllable = (word: string): string => word.split(' ')[0] as string;

/** Near words to slip to: same rhyme, same first sound, or the same word with another tone. */
function slips(stage: number, target: VietWord, count: number): string[] {
  const split = splitSyllable(firstSyllable(target.word));
  const pool = (WORDS[stage] ?? []).filter((other) => other.word !== target.word);
  const near = pool.filter((other) => {
    const otherSplit = splitSyllable(firstSyllable(other.word));
    return (
      otherSplit &&
      split &&
      (otherSplit.rhyme === split.rhyme || otherSplit.initial === split.initial)
    );
  });
  const ordered = [...near, ...pool.filter((other) => !near.includes(other))];
  const start =
    Math.abs([...target.word].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)) %
    Math.max(1, ordered.length);
  const picked: string[] = [];
  for (let step = 0; picked.length < count && step < ordered.length; step++) {
    const candidate = ordered[(start + step * 7) % ordered.length]?.word;
    if (candidate && !picked.includes(candidate)) picked.push(candidate);
  }
  return picked;
}

function choice(
  stage: number,
  tier: 1 | 2 | 3,
  kind: VietKind,
  prompt: string,
  target: VietWord,
  extra: Partial<VietQuestion> = {},
): VietQuestion {
  const options = [target.word, ...slips(stage, target, 2)];
  const answer = [...target.word].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % options.length;
  const rotated = [...options.slice(answer), ...options.slice(0, answer)];
  return {
    id: `viet${stage}-${kind}-${target.word}`,
    stage,
    tier,
    kind,
    prompt,
    word: target.word,
    picture: target.picture,
    options: rotated,
    answer: rotated.indexOf(target.word),
    ...extra,
  };
}

function buildQuestion(stage: number, tier: 1 | 2 | 3, target: VietWord): VietQuestion {
  const syllable = firstSyllable(target.word);
  const split = splitSyllable(syllable) as NonNullable<ReturnType<typeof splitSyllable>>;
  const others = (WORDS[stage] ?? [])
    .map((other) => splitSyllable(firstSyllable(other.word)))
    .filter((other): other is NonNullable<typeof other> => Boolean(other));
  const pick = (values: string[], own: string): string[] => {
    const rest = [...new Set(values)].filter((value) => value !== own && value !== '');
    const start =
      Math.abs([...syllable].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)) %
      Math.max(1, rest.length);
    return [
      own,
      rest[start % rest.length] as string,
      rest[(start + 5) % rest.length] as string,
    ].filter((value, index, all) => all.indexOf(value) === index);
  };
  return {
    id: `viet${stage}-build-${target.word}`,
    stage,
    tier,
    kind: 'build',
    prompt: target.picture ? 'Ghép tiếng của tranh.' : 'Ghép tiếng.',
    word: syllable,
    picture: target.picture,
    options: [],
    answer: 0,
    build: {
      initial: split.initial,
      rhyme: split.rhyme,
      tone: split.tone,
      initials: pick(
        others.map((other) => other.initial),
        split.initial,
      ),
      rhymes: pick(
        others.map((other) => other.rhyme),
        split.rhyme,
      ),
      tones: TONES.filter(
        (tone) => tone === split.tone || tone === 'ngang' || tone === 'sac',
      ).slice(0, 3),
    },
  };
}

export { buildQuestion, choice, firstSyllable, joinSyllable, slips, WORDS, withoutTone };
