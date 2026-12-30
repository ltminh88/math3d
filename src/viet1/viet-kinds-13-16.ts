// Which forms stand at stages 13–14, by tier: the theme sentence forms of the table.
// A sentence form stands only while its stage has a sentence table; listening only
// with a voice. Stages 15–16 take other data and are dealt later. The table comes in
// as a parameter, gathered by sentences.ts until the stage tables are written.
import type { SkillTier } from '../learning/skill-tiers';
import { type ThemeSentence, themeSentencesOf } from './sentences';
import { fillWord } from './viet-fill-word';
import { order } from './viet-find-forms';
import type { VietGenerator } from './viet-kinds';
import { listenSentence } from './viet-listen-sentence';
import { pictureSentence } from './viet-picture-sentence';
import { sentencePicture } from './viet-sentence-picture';
import { sentenceTrueFalse } from './viet-sentence-true-false';

type SentenceForm = typeof fillWord;

export function kindsFor13To16(
  stage: number,
  tier: SkillTier,
  voice: boolean,
  table: readonly ThemeSentence[] = themeSentencesOf(stage),
): VietGenerator[] {
  if (!table.length) return [];
  const sentence =
    (make: SentenceForm): VietGenerator =>
    (rng, s, t) =>
      make(rng, s, t, table);
  const twice = (make: SentenceForm): VietGenerator[] => [sentence(make), sentence(make)];
  if (stage === 13) {
    if (tier === 1) return [...twice(sentencePicture), sentence(fillWord)];
    if (tier === 2) return [...twice(order), sentence(fillWord)];
    return [sentence(order), ...twice(fillWord), sentence(sentencePicture)];
  }
  if (stage === 14) {
    if (tier === 1)
      return [...twice(sentencePicture), ...(voice ? [sentence(listenSentence)] : [])];
    if (tier === 2) return [...twice(sentenceTrueFalse), sentence(sentencePicture)];
    return [sentence(sentenceTrueFalse), sentence(pictureSentence), sentence(order)];
  }
  return [];
}
