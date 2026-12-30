// The long-passage forms of stages 21–23: two questions on one text, finding a rhyme
// in it, its missing word, what it is about, and its last sentence. The passage table
// comes in as a parameter; a form deals only rows carrying the part it asks about.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import type { LongPassage } from './long-passage';
import { choiceStep, wordOption } from './viet-forms';
import { makeVietItem, type VietHints, type VietItem, type VietKind } from './viet-item';
import { firstSentence, passageText, pickPassage, storyOf } from './viet-passage-forms';

const hint = (key: string): PromptRef => ({ key });
type Table = readonly LongPassage[];

/** One choice step of word buttons, settled on the right word unless told otherwise. */
const choice = (
  rng: Rng,
  right: string,
  wrong: readonly string[],
  solved: string = right,
  prompt?: PromptRef,
): VietItem['steps'] =>
  choiceStep(
    rng,
    wordOption(right, true),
    wrong.map((word) => wordOption(word, false)),
    solved,
    prompt,
  );

/** One long-passage question: its word is the first sentence of its text. */
const item = (
  stage: number,
  tier: SkillTier,
  kind: VietKind,
  passage: LongPassage,
  story: PromptRef,
  steps: VietItem['steps'],
  hints: VietHints | readonly VietHints[],
): VietItem => makeVietItem(stage, tier, kind, firstSentence(passage), story, steps, hints);

/** Two questions that follow each other on the same text, from question `first` on. */
export function passagePair(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: Table,
  first: 0 | 1,
): VietItem {
  const passage = pickPassage(rng, table, (one) => Boolean(one.questions));
  const questions = (passage.questions as NonNullable<LongPassage['questions']>).slice(
    first,
    first + 2,
  );
  const buttons = questions.flatMap((question) => [question.right, ...question.wrong]);
  return item(
    stage,
    tier,
    'passage-pair',
    passage,
    storyOf('passageRead', passage, buttons),
    questions.flatMap((question) =>
      choice(rng, question.right, question.wrong, question.right, {
        key: 'word',
        params: { word: question.ask },
      }),
    ),
    questions.map(() => [hint('hintPassageQuestion'), hint('hintPassageQuestionRead')] as const),
  );
}

/** Where a word stands whole in a text, or -1: never inside another syllable. */
function wordAt(text: string, word: string): number {
  for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + 1)) {
    const before = text[at - 1] ?? ' ';
    const after = text[at + word.length] ?? ' ';
    if (!/\p{L}/u.test(before) && !/\p{L}/u.test(after)) return at;
  }
  return -1;
}

export function passageGap(rng: Rng, stage: number, tier: SkillTier, table: Table): VietItem {
  const passage = pickPassage(rng, table, (one) => Boolean(one.gap));
  const gap = passage.gap as NonNullable<LongPassage['gap']>;
  const text = passageText(passage);
  const at = wordAt(text, gap.word);
  const blank = `${text.slice(0, at)}___${text.slice(at + gap.word.length)}`;
  const settled = passage.sentences.find((one) => wordAt(one, gap.word) >= 0) ?? text;
  const buttons = [gap.word, ...gap.wrong];
  return item(
    stage,
    tier,
    'passage-gap',
    passage,
    { key: 'passageGap', params: { blank, words: buttons.join(', ') } },
    choice(rng, gap.word, gap.wrong, settled),
    [hint('hintFillWordNoPicture'), hint('hintFillWordTry')],
  );
}

export function passageAbout(rng: Rng, stage: number, tier: SkillTier, table: Table): VietItem {
  const passage = pickPassage(rng, table, (one) => Boolean(one.about));
  const about = passage.about as NonNullable<LongPassage['about']>;
  const buttons = [about.right, ...about.wrong];
  return item(
    stage,
    tier,
    'passage-about',
    passage,
    storyOf('passageRead', passage, buttons),
    choice(rng, about.right, about.wrong, about.right, hint('passageAboutPrompt')),
    [hint('hintPassageAbout'), hint('hintPassageAboutPart')],
  );
}

export function passageEnding(rng: Rng, stage: number, tier: SkillTier, table: Table): VietItem {
  const passage = pickPassage(
    rng,
    table,
    (one) => Boolean(one.endings) && one.sentences.length >= 4,
  );
  const endings = passage.endings as NonNullable<LongPassage['endings']>;
  const last = passage.sentences[3] as string;
  const buttons = [last, ...endings];
  return item(
    stage,
    tier,
    'passage-ending',
    passage,
    {
      key: 'passageEnding',
      params: { passage: passage.sentences.slice(0, 3).join(' '), words: buttons.join(', ') },
    },
    choice(rng, last, endings, last, hint('passageEndingPrompt')),
    [hint('hintPassageEnding'), hint('hintPassageEndingAgainst')],
  );
}
