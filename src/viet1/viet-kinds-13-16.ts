// Which forms stand at stages 13–16, by tier: the theme sentence forms of stages
// 13–15 and the deed forms of stage 16. A form stands only while its stage has its
// table; listening only with a voice. The tables come in as parameters, gathered by
// sentences.ts until the stage tables are written.
import type { SkillTier } from '../learning/skill-tiers';
import {
  type DeedSentence,
  deedSentencesOf,
  type ThemeSentence,
  themeSentencesOf,
} from './sentences';
import { deedTrueFalse } from './viet-deed-true-false';
import { fillWord } from './viet-fill-word';
import { order } from './viet-find-forms';
import type { VietGenerator } from './viet-kinds';
import { listenSentence } from './viet-listen-sentence';
import { matchHalves } from './viet-match-halves';
import { pictureSentence } from './viet-picture-sentence';
import { rightDeed } from './viet-right-deed';
import { sentencePicture } from './viet-sentence-picture';
import { sentenceTrueFalse } from './viet-sentence-true-false';

export function kindsFor13To16(
  stage: number,
  tier: SkillTier,
  voice: boolean,
  table: readonly ThemeSentence[] = themeSentencesOf(stage),
  deedTable: readonly DeedSentence[] = deedSentencesOf(stage),
): VietGenerator[] {
  const sentence =
    <S>(
      make: (rng: never, s: number, t: SkillTier, rows: readonly S[]) => ReturnType<VietGenerator>,
      rows: readonly S[],
    ): VietGenerator =>
    (rng, s, t) =>
      make(rng as never, s, t, rows);
  const theme = (make: typeof fillWord): VietGenerator => sentence(make, table);
  const deed = (make: typeof rightDeed): VietGenerator => sentence(make, deedTable);
  const twice = (make: VietGenerator): VietGenerator[] => [make, make];
  if (stage === 16) {
    if (!deedTable.length) return [];
    if (tier === 1) return [...twice(deed(rightDeed)), deed(sentencePicture)];
    if (tier === 2) return [...twice(deed(deedTrueFalse)), deed(pictureSentence)];
    return [deed(rightDeed), deed(deedTrueFalse), deed(pictureSentence)];
  }
  if (!table.length) return [];
  if (stage === 13) {
    if (tier === 1) return [...twice(theme(sentencePicture)), theme(fillWord)];
    if (tier === 2) return [...twice(theme(order)), theme(fillWord)];
    return [theme(order), ...twice(theme(fillWord)), theme(sentencePicture)];
  }
  if (stage === 14) {
    if (tier === 1)
      return [
        ...twice(theme(sentencePicture)),
        voice ? theme(listenSentence) : theme(pictureSentence),
      ];
    if (tier === 2) return [...twice(theme(sentenceTrueFalse)), theme(sentencePicture)];
    return [theme(sentenceTrueFalse), theme(pictureSentence), theme(order), theme(fillWord)];
  }
  if (stage === 15) {
    if (tier === 1) return [...twice(theme(matchHalves)), theme(sentencePicture)];
    if (tier === 2) return [...twice(theme(order)), theme(fillWord)];
    return [...twice(theme(fillWord)), theme(order), theme(matchHalves)];
  }
  return [];
}
