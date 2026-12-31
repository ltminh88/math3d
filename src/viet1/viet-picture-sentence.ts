// Look at a scene and choose its sentence (stages 14 and 16): the two pictures stand
// on the card, the buttons are three sentences printed as in a book. The two wrong
// sentences are other scenes' sentences, one sharing the first picture and one the
// second, and no two of the three differ by more than two syllables, so length never
// tells the answer. The table is a parameter.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { PromptRef } from '../reasoning/reasoning-types';
import { choiceStep } from './viet-forms';
import { makeVietItem, type VietItem } from './viet-item';
import { shuffled } from './viet-pick';
import {
  type AnySentence,
  buttonSentences,
  pickSentence,
  printedSentence,
  type SceneSentence,
  sentenceOption,
  sentenceText,
  sentenceWith,
} from './viet-sentence-pick';

const hint = (key: string): PromptRef => ({ key });

const syllables = (sentence: SceneSentence): number => sentenceText(sentence).split(' ').length;
const nearLength = (a: SceneSentence, b: SceneSentence): boolean =>
  Math.abs(syllables(a) - syllables(b)) <= 2;

/** Wrong scenes beside this one, split by the picture they share, near in length. */
function sidesOf<S extends SceneSentence>(
  scene: S,
  table: readonly S[],
): { first: S[]; second: S[] } {
  const first: S[] = [];
  const second: S[] = [];
  const seen = new Set<string>();
  for (const other of buttonSentences(table)) {
    if (!scene.pictures || !other.pictures || !nearLength(scene, other)) continue;
    const key = [...other.pictures].sort().join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    if (other.pictures[0] === scene.pictures[0] && other.pictures[1] !== scene.pictures[1])
      first.push(other);
    else if (other.pictures[1] === scene.pictures[1] && other.pictures[0] !== scene.pictures[0])
      second.push(other);
  }
  return { first, second };
}

const pairStands = <S extends SceneSentence>(scene: S, table: readonly S[]): boolean => {
  const { first, second } = sidesOf(scene, table);
  return first.some((one) => second.some((other) => nearLength(one, other)));
};

export function pictureSentence(
  rng: Rng,
  stage: number,
  tier: SkillTier,
  table: readonly SceneSentence[],
): VietItem {
  const scene = pickSentence(
    rng,
    table.filter((one) => one.seen || one.pictures),
    (one) => Boolean(one.seen) || pairStands(one, table),
  );
  if (scene.seen) {
    const altered = (scene.wrong ?? []).map((word) =>
      scene.asked ? sentenceWith(scene as AnySentence, word) : sentenceText(scene),
    );
    const option = (text: string, correct: boolean) => ({
      id: text,
      label: printedSentence({ cards: text.split(' ') }),
      correct,
    });
    return makeVietItem(
      stage,
      tier,
      'picture-sentence',
      sentenceText(scene),
      {
        key: 'pictureSentence',
        params: { words: [sentenceText(scene), ...altered].join(', ') },
      },
      choiceStep(
        rng,
        option(sentenceText(scene), true),
        altered.map((text) => option(text, false)),
        printedSentence(scene),
      ),
      [hint('hintPicture'), hint('hintSentencePicture')],
      { pictures: [scene.seen.right] },
    );
  }
  const { first, second } = sidesOf(scene, table);
  const pairs = first.flatMap((one) =>
    second.filter((other) => nearLength(one, other)).map((other) => [one, other] as const),
  );
  const wrong = shuffled(rng, pairs)[0] as readonly [SceneSentence, SceneSentence];
  const buttons = [scene, ...wrong];
  return makeVietItem(
    stage,
    tier,
    'picture-sentence',
    sentenceText(scene),
    {
      key: 'pictureSentence',
      params: { words: buttons.map(sentenceText).join(', ') },
    },
    choiceStep(
      rng,
      sentenceOption(scene, true),
      wrong.map((one) => sentenceOption(one, false)),
      printedSentence(scene),
    ),
    [hint('hintPicture'), hint('hintSentencePicture')],
    { pictures: scene.pictures },
  );
}
