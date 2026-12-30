// The passage forms: choose its picture, answer about it, tell it whole, judge, or order.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ChoiceOption, PromptRef } from '../reasoning/reasoning-types';
import type { Passage } from './passage';
import { choiceStep, wordOption } from './viet-forms';
import { makeVietItem, type VietHints, type VietItem } from './viet-item';
import { pick, shuffled } from './viet-pick';
import type { SceneSentence } from './viet-sentence-pick';
import { cachedRows, canDealWrongScenes, wrongSentences } from './viet-wrong-scenes';

const hint = (key: string): PromptRef => ({ key });

export type PassageLike = Pick<Passage, 'sentences' | 'pictures' | 'says' | 'events'>;
type Like = PassageLike;
export const passageText = (passage: Like): string => passage.sentences.join(' ');
export const firstSentence = (passage: Like): string => passage.sentences[0] ?? '';

export function pickPassage<T extends Like>(
  rng: Rng,
  table: readonly T[],
  usable: (passage: T) => boolean = () => true,
): T {
  const pool = table.filter(usable);
  if (!pool.length) throw new Error('viet passage: empty passage table');
  return pick(rng, pool);
}

type PassageScene<T extends Like> = SceneSentence & { readonly passage: T };

const asScene = <T extends Like>(passage: T): PassageScene<T> => ({
  cards: passage.sentences,
  pictures: passage.pictures,
  passage,
});
const scenesOf = <T extends Like>(table: readonly T[]): PassageScene<T>[] =>
  cachedRows(table, asScene);

export const passagePictureUsable = <T extends Like>(passage: T, table: readonly T[]): boolean =>
  Boolean(passage.pictures) &&
  canDealWrongScenes(scenesOf(table)[table.indexOf(passage)] as PassageScene<T>, scenesOf(table));

const sceneOption = (passage: Like, correct: boolean): ChoiceOption => ({
  id: firstSentence(passage),
  label: { key: 'word', params: { word: firstSentence(passage) } },
  drawing: `picture:${(passage.pictures ?? []).join('|')}`,
  correct,
});

export const storyOf = (key: string, passage: Like, words: readonly string[]): PromptRef => ({
  key,
  params: { passage: passageText(passage), words: words.join(', ') },
});

export function passagePicture<T extends Like>(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly T[],
): VietItem {
  const passage = pickPassage(rng, table, (one) => passagePictureUsable(one, table));
  const scenes = scenesOf(table);
  const wrong = wrongSentences(rng, scenes[table.indexOf(passage)] as PassageScene<T>, scenes).map(
    (scene) => scene.passage,
  );
  return makeVietItem(
    stage,
    tier,
    'passage-picture',
    firstSentence(passage),
    storyOf('passagePicture', passage, [passage, ...wrong].map(firstSentence)),
    choiceStep(
      rng,
      sceneOption(passage, true),
      wrong.map((one) => sceneOption(one, false)),
      firstSentence(passage),
    ),
    [hint('hintPassagePicture'), hint('hintPassagePictureTwo')],
  );
}

export function passageQuestion(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly Passage[],
): VietItem {
  const passage = pickPassage(rng, table);
  const question = passage.questions[tier === 1 ? 0 : 1];
  return makeVietItem(
    stage,
    tier,
    'passage-question',
    firstSentence(passage),
    storyOf('passageRead', passage, [question.right, ...question.wrong]),
    choiceStep(
      rng,
      wordOption(question.right, true),
      question.wrong.map((word) => wordOption(word, false)),
      question.right,
      { key: 'word', params: { word: question.ask } },
    ),
    [hint('hintPassageQuestion'), hint('hintPassageQuestionRead')],
  );
}

export function passageIdea(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly Passage[],
): VietItem {
  const passage = pickPassage(rng, table, (one) => Boolean(one.idea));
  const idea = passage.idea as NonNullable<Passage['idea']>;
  return makeVietItem(
    stage,
    tier,
    'passage-idea',
    firstSentence(passage),
    storyOf('passageRead', passage, [idea.right, ...idea.wrong]),
    choiceStep(
      rng,
      wordOption(idea.right, true),
      idea.wrong.map((word) => wordOption(word, false)),
      idea.right,
      hint('passageIdeaPrompt'),
    ),
    [hint('hintPassageIdea'), hint('hintPassageIdeaHalf')],
  );
}

export function passageTrueFalse<T extends Like>(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly T[],
): VietItem {
  const passage = pickPassage(rng, table, (one) => Boolean(one.says));
  const says = passage.says as NonNullable<Like['says']>;
  const right = rng() < 0.5;
  const statement = right ? says.right : says.wrong;
  return makeVietItem(
    stage,
    tier,
    'passage-true-false',
    firstSentence(passage),
    storyOf('passageRead', passage, [statement]),
    [
      {
        kind: 'verdict',
        prompt: hint('passageTrueFalsePrompt'),
        statement: { key: 'word', params: { word: statement } },
        answer: right,
      },
    ],
    [hint('hintPassageTrueFalse'), hint('hintPassageTrueFalseWords')],
  );
}

export function passageEvents<T extends Like>(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly T[],
): VietItem {
  const passage = pickPassage(rng, table, (one) => [3, 4].includes(one.events?.length ?? 0));
  const events = passage.events as readonly string[];
  const deal = () =>
    shuffled(
      rng,
      events.map((event, at) => ({ event, at })),
    );
  let tiles = deal();
  for (let tries = 0; tries < 100 && tiles.every((tile, at) => tile.at === at); tries++)
    tiles = deal();
  const settled = events.join(', ');
  const settledLine = `${settled.charAt(0).toUpperCase()}${settled.slice(1)}.`;
  return makeVietItem(
    stage,
    tier,
    'passage-events',
    firstSentence(passage),
    storyOf(
      'passageEvents',
      passage,
      tiles.map((tile) => tile.event),
    ),
    [
      {
        kind: 'order',
        prompt: hint('passageEventsPrompt'),
        tiles: tiles.map((tile) => ({ key: 'word', params: { word: tile.event } })),
        answer: events.map((_, at) => tiles.findIndex((tile) => tile.at === at)),
        solved: { key: 'word', params: { word: settledLine } },
      },
    ],
    [hint('hintPassageEvents'), hint('hintPassageEventsFirst')] as VietHints,
  );
}
