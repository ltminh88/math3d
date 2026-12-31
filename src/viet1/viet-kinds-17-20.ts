// Which forms stand at stages 17–20, by tier: the passage forms of 17 and 19, the
// nature forms of 18, and the job and name forms of 20. A form stands only while its
// stage has its table and a row it can deal. The tables come in as parameters,
// gathered by sentences.ts until the stage tables are written.
import type { SkillTier } from '../learning/skill-tiers';
import type { JobPlace } from './job-place';
import type { NatureSentence } from './nature-sentence';
import type { Passage } from './passage';
import {
  jobPlacesOf,
  nameSentencesOf,
  natureSentencesOf,
  passagesOf,
  themeSentencesOf,
} from './sentences';
import type { ThemeSentence } from './theme-sentence';
import { fillWord } from './viet-fill-word';
import { order } from './viet-find-forms';
import { findInSentence, findInSentenceUsable, rhymesOf9To12 } from './viet-find-in-sentence';
import { build } from './viet-forms';
import type { VietGenerator } from './viet-kinds';
import { matchJob, matchJobUsable } from './viet-match-job';
import {
  passageEvents,
  passageIdea,
  passagePicture,
  passagePictureUsable,
  passageQuestion,
  passageTrueFalse,
} from './viet-passage-forms';
import { headOf } from './viet-pick';
import { pictureSentence } from './viet-picture-sentence';
import { properName } from './viet-proper-name';
import { sentencePicture } from './viet-sentence-picture';
import { type VietWord, wordsUpTo } from './words';

export interface Tables17To20 {
  readonly passages?: readonly Passage[];
  readonly nature?: readonly NatureSentence[];
  readonly theme?: readonly ThemeSentence[];
  readonly names?: readonly ThemeSentence[];
  readonly jobs?: readonly JobPlace[];
  readonly buildWords?: readonly VietWord[];
}

export function kindsFor17To20(
  stage: number,
  tier: SkillTier,
  _voice: boolean,
  tables: Tables17To20 = {},
): VietGenerator[] {
  const passages = tables.passages ?? passagesOf(stage);
  const nature = tables.nature ?? natureSentencesOf(stage);
  const theme = tables.theme ?? themeSentencesOf(stage);
  const names = tables.names ?? nameSentencesOf(stage);
  const jobs = tables.jobs ?? jobPlacesOf(stage);
  const fresh = rhymesOf9To12();
  const buildWords = (tables.buildWords ?? wordsUpTo(stage)).filter((word) =>
    fresh.has(headOf(word.word)?.rhyme ?? ''),
  );
  const twice = (make: VietGenerator): VietGenerator[] => [make, make];
  const only = (stands: boolean, make: VietGenerator): VietGenerator[] => (stands ? [make] : []);

  if (stage === 17 || stage === 19) {
    if (!passages.length) return [];
    const question: VietGenerator = (rng, s, t) => passageQuestion(rng, s, t, passages);
    const picture: VietGenerator = (rng, s, t) => passagePicture(rng, s, t, passages);
    const pictureStands = passages.some((one) => passagePictureUsable(one, passages));
    if (tier === 1) return [...twice(question), ...only(pictureStands, picture)];
    if (stage === 17) {
      const events: VietGenerator = (rng, s, t) => passageEvents(rng, s, t, passages);
      const idea: VietGenerator = (rng, s, t) => passageIdea(rng, s, t, passages);
      const eventsStands = passages.some((one) => one.events?.length === 3);
      const ideaStands = passages.some((one) => one.idea);
      if (tier === 2) return [...(eventsStands ? twice(events) : []), question];
      return [...(ideaStands ? twice(idea) : []), ...only(eventsStands, events), question];
    }
    const trueFalse: VietGenerator = (rng, s, t) => passageTrueFalse(rng, s, t, passages);
    const trueFalseStands = passages.some((one) => one.says);
    if (tier === 2) return [...(trueFalseStands ? twice(trueFalse) : []), question];
    return [...twice(question), ...only(trueFalseStands, trueFalse)];
  }

  if (stage === 18) {
    const buildKind: VietGenerator = (rng, s, t) => build(rng, s, t, buildWords);
    if (!nature.length) return tier === 3 ? only(buildWords.length > 0, buildKind) : [];
    const picture: VietGenerator = (rng, s, t) => sentencePicture(rng, s, t, nature);
    const fill: VietGenerator = (rng, s, t) => fillWord(rng, s, t, nature);
    const find: VietGenerator = (rng, s, t) => findInSentence(rng, s, t, nature);
    const findStands = findInSentenceUsable(nature);
    if (tier === 1) return [...twice(picture), fill];
    if (tier === 2) return [...(findStands ? twice(find) : []), fill];
    const sentence: VietGenerator = (rng, s, t) => pictureSentence(rng, s, t, nature);
    return [...only(findStands, find), sentence, fill, ...only(buildWords.length > 0, buildKind)];
  }

  if (stage === 20) {
    const picture: VietGenerator = (rng, s, t) => sentencePicture(rng, s, t, theme);
    const fill: VietGenerator = (rng, s, t) => fillWord(rng, s, t, theme);
    const job: VietGenerator = (rng, s, t) => matchJob(rng, s, t, jobs);
    const name: VietGenerator = (rng, s, t) => properName(rng, s, t, names);
    const orderKind: VietGenerator = (rng, s, t) => order(rng, s, t, [...theme, ...names]);
    const sentence: VietGenerator = (rng, s, t) => pictureSentence(rng, s, t, theme);
    const jobStands = matchJobUsable(jobs);
    if (tier === 1)
      return [
        ...only(theme.length > 0, picture),
        ...only(theme.length > 0, fill),
        ...only(jobStands, job),
      ];
    if (tier === 2)
      return [
        ...(theme.length + names.length ? twice(orderKind) : []),
        ...only(names.length > 0, name),
      ];
    return [
      ...(names.length ? twice(name) : []),
      ...only(theme.length + names.length > 0, orderKind),
      ...only(jobStands, job),
      ...only(theme.length > 0, sentence),
    ];
  }
  return [];
}
