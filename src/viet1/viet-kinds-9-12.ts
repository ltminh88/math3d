// Which forms stand at stages 9–12, by tier: the stage's sentence forms at least half
// the time, the rest review. A sentence form stands only while its stage has a sentence
// table; listening only with a voice. The table comes in as a parameter, gathered by
// sentences.ts until the stage tables are written.
import type { SkillTier } from '../learning/skill-tiers';
import { type ShortSentence, sentencesOf } from './sentences';
import { fillRhyme } from './viet-fill-rhyme';
import { fillWord } from './viet-fill-word';
import { find, order } from './viet-find-forms';
import { fixSentence } from './viet-fix-sentence';
import { build, split } from './viet-forms';
import type { PictureForms, VietGenerator } from './viet-kinds';
import { listenSentence } from './viet-listen-sentence';
import { matchSentence } from './viet-match-sentence';
import { sentencePicture } from './viet-sentence-picture';
import { wordsUpTo } from './words';

export function kindsFor9To12(
  stage: number,
  tier: SkillTier,
  voice: boolean,
  forms: PictureForms,
  table: readonly ShortSentence[] = sentencesOf(stage),
): VietGenerator[] {
  const { pictureWord, wordPicture } = forms;
  const words = wordsUpTo(stage);
  const hasSentences = table.length > 0;
  type SentenceForm = (
    rng: Parameters<VietGenerator>[0],
    s: number,
    t: SkillTier,
    table: readonly ShortSentence[],
  ) => ReturnType<VietGenerator>;
  const sentence = (make: SentenceForm): VietGenerator[] =>
    hasSentences ? [(rng, s, t) => make(rng, s, t, table)] : [];
  const twice = (make: SentenceForm): VietGenerator[] => [...sentence(make), ...sentence(make)];
  const findRhyme: VietGenerator = (rng, s, t) => find(rng, s, t, 'find-rhyme');
  const fillRhymeKind: VietGenerator = (rng, s, t) => fillRhyme(rng, s, t, words);
  const orderKind: VietGenerator = (rng, s, t) => order(rng, s, t, table);
  if (stage === 9) {
    if (tier === 1) return [...twice(matchSentence), pictureWord, wordPicture];
    if (tier === 2) return [...twice(fillWord), build];
    return [...sentence(fillWord), build, split, findRhyme];
  }
  if (stage === 10) {
    if (tier === 1) return [...(voice ? twice(listenSentence) : []), wordPicture, pictureWord];
    if (tier === 2) return [orderKind, orderKind, build];
    return [orderKind, orderKind, split, findRhyme];
  }
  if (stage === 11) {
    if (tier === 1) return [findRhyme, findRhyme, pictureWord, wordPicture];
    if (tier === 2) return [fillRhymeKind, fillRhymeKind, ...sentence(fixSentence)];
    return [...twice(fixSentence), split, build];
  }
  // Stage 12, review.
  if (tier === 1) return [...twice(sentencePicture), wordPicture, pictureWord];
  if (tier === 2) return [build, fillRhymeKind, findRhyme];
  return [...sentence(sentencePicture), split, findRhyme, orderKind];
}
