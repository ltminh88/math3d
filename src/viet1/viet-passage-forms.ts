// The passage forms of stages 17 and 19: read a short text, then choose its picture,
// answer about it, tell it whole, judge a sentence against it, or order what happens.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ChoiceOption, PromptRef } from '../reasoning/reasoning-types';
import type { Passage } from './passage';
import { choiceStep, wordOption } from './viet-forms';
import { makeVietItem, type VietHints, type VietItem } from './viet-item';
import { pick, shuffled } from './viet-pick';
import type { SceneSentence } from './viet-sentence-pick';
import { canDealWrongScenes, wrongSentences } from './viet-wrong-scenes';

const hint = (key: string): PromptRef => ({ key });
export const passageText = (passage: Passage): string => passage.sentences.join(' ');

const firstSentence = (passage: Passage): string => passage.sentences[0] ?? '';

function pickPassage(
  rng: Rng,
  table: readonly Passage[],
  usable: (passage: Passage) => boolean = () => true,
): Passage {
  const pool = table.filter(usable);
  if (!pool.length) throw new Error('viet passage: empty passage table');
  return pick(rng, pool);
}

type PassageScene = SceneSentence & { readonly passage: Passage };

const asScene = (passage: Passage): PassageScene => ({
  cards: passage.sentences,
  pictures: passage.pictures,
  passage,
});

/** The passages of one table as scenes, remembered: fresh scenes on every draw
 * would defeat every memory kept per table and target. */
const SCENES = new WeakMap<readonly Passage[], PassageScene[]>();
const scenesOf = (table: readonly Passage[]): PassageScene[] => {
  let scenes = SCENES.get(table);
  if (!scenes) {
    scenes = table.map(asScene);
    SCENES.set(table, scenes);
  }
  return scenes;
};

/** This passage's scene can stand with two wrong scenes, one sharing each picture. */
export const passagePictureUsable = (passage: Passage, table: readonly Passage[]): boolean =>
  Boolean(passage.pictures) &&
  canDealWrongScenes(
    scenesOf(table).find((scene) => scene.passage === passage) as PassageScene,
    scenesOf(table),
  );

const sceneOption = (passage: Passage, correct: boolean): ChoiceOption => ({
  id: firstSentence(passage),
  label: { key: 'word', params: { word: firstSentence(passage) } },
  drawing: `picture:${(passage.pictures ?? []).join('|')}`,
  correct,
});

const storyOf = (key: string, passage: Passage, words: readonly string[]): PromptRef => ({
  key,
  params: { passage: passageText(passage), words: words.join(', ') },
});

export function passagePicture(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly Passage[],
): VietItem {
  const passage = pickPassage(rng, table, (one) => passagePictureUsable(one, table));
  const wrong = wrongSentences(
    rng,
    scenesOf(table).find((scene) => scene.passage === passage) as PassageScene,
    scenesOf(table),
  ).map((scene) => scene.passage);
  const scenes = [passage, ...wrong];
  return makeVietItem(
    stage,
    tier,
    'passage-picture',
    firstSentence(passage),
    storyOf('passagePicture', passage, scenes.map(firstSentence)),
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
  const buttons = [question.right, ...question.wrong];
  return makeVietItem(
    stage,
    tier,
    'passage-question',
    firstSentence(passage),
    storyOf('passageRead', passage, buttons),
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
  const buttons = [idea.right, ...idea.wrong];
  return makeVietItem(
    stage,
    tier,
    'passage-idea',
    firstSentence(passage),
    storyOf('passageRead', passage, buttons),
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

export function passageTrueFalse(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly Passage[],
): VietItem {
  const passage = pickPassage(rng, table, (one) => Boolean(one.says));
  const says = passage.says as NonNullable<Passage['says']>;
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

export function passageEvents(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly Passage[],
): VietItem {
  const passage = pickPassage(rng, table, (one) => one.events?.length === 3);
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
        solved: {
          key: 'word',
          params: { word: `${settled.charAt(0).toUpperCase()}${settled.slice(1)}.` },
        },
      },
    ],
    [hint('hintPassageEvents'), hint('hintPassageEventsFirst')] as VietHints,
  );
}
