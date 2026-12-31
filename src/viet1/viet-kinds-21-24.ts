// Which forms stand at stages 21–24, by tier: the long-passage forms of 21–23 and
// the review of 24. A form stands only while its stage has a row it can deal. The
// table comes in as a parameter, gathered by sentences.ts until the tables stand.
import type { SkillTier } from '../learning/skill-tiers';
import type { LongPassage } from './long-passage';
import { longPassagesOf } from './sentences';
import { findInPassage, findInPassageUsable } from './viet-find-in-sentence';
import type { VietGenerator } from './viet-kinds';
import { passageAbout, passageEnding, passageGap, passagePair } from './viet-long-passage-forms';
import {
  passageEvents,
  passagePicture,
  passagePictureUsable,
  passageTrueFalse,
} from './viet-passage-forms';
import { type DrawStage, makeReviewItem } from './viet-review';

export function kindsFor21To24(
  stage: number,
  tier: SkillTier,
  voice: boolean,
  table: readonly LongPassage[] = longPassagesOf(stage),
  draw?: DrawStage,
): VietGenerator[] {
  const twice = (make: VietGenerator): VietGenerator[] => [make, make];
  const only = (stands: boolean, make: VietGenerator): VietGenerator[] => (stands ? [make] : []);
  const picture: VietGenerator = (rng, s, t) => passagePicture(rng, s, t, table);
  const pictureStands = table.some((one) => passagePictureUsable(one, table));

  if (stage === 24) return draw ? [(rng, _s, t) => makeReviewItem(rng, t, voice, draw)] : [];
  if (!table.length) return [];

  if (stage === 21) {
    const pairFrom =
      (first: 0 | 1): VietGenerator =>
      (rng, s, t) =>
        passagePair(rng, s, t, table, first);
    const find: VietGenerator = (rng, s, t) => findInPassage(rng, s, t, table);
    const pairStands = table.some((one) => one.questions);
    const findStands = findInPassageUsable(table);
    if (tier === 1)
      return [...only(pictureStands, picture), ...(pairStands ? twice(pairFrom(0)) : [])];
    if (tier === 2) return [...(pairStands ? twice(pairFrom(1)) : []), ...only(findStands, find)];
    return [...(findStands ? twice(find) : []), ...only(pairStands, pairFrom(1))];
  }

  if (stage === 22) {
    const gap: VietGenerator = (rng, s, t) => passageGap(rng, s, t, table);
    const about: VietGenerator = (rng, s, t) => passageAbout(rng, s, t, table);
    const trueFalse: VietGenerator = (rng, s, t) => passageTrueFalse(rng, s, t, table);
    const gapStands = table.some((one) => one.gap);
    const aboutStands = table.some((one) => one.about);
    const trueFalseStands = table.some((one) => one.says);
    if (tier === 1) return [...only(pictureStands, picture), ...(gapStands ? twice(gap) : [])];
    if (tier === 2) return [...(trueFalseStands ? twice(trueFalse) : []), ...only(gapStands, gap)];
    return [...(aboutStands ? twice(about) : []), ...only(trueFalseStands, trueFalse)];
  }

  if (stage === 23) {
    const ending: VietGenerator = (rng, s, t) => passageEnding(rng, s, t, table);
    const events: VietGenerator = (rng, s, t) => passageEvents(rng, s, t, table);
    const endingStands = table.some((one) => one.endings && one.sentences.length >= 4);
    const eventsStands = table.some((one) => [3, 4].includes(one.events?.length ?? 0));
    if (tier === 1)
      return [...only(pictureStands, picture), ...(endingStands ? twice(ending) : [])];
    return [...(eventsStands ? twice(events) : []), ...only(endingStands, ending)];
  }
  return [];
}
