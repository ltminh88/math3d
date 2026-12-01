// CEC per-unit stage helpers (Phase 1B-units): the unit builder the 7
// `cec-units-block-*.ts` files share, so a block file lists only its own
// stages. Words are named, not pasted: `unitWords` resolves each name
// against the bank and throws on an unknown one (same contract as the
// `topicWords` helper `units.ts` used for stages 1–8).
import type { EnglishSkillId, EnglishUnit, EnglishWord } from '../english-types';
import { ENGLISH_TOPIC_WORDS } from './topics';
import { wordByName } from './word-bank';

/** Bank words by name, deduped, in the order listed. */
export function unitWords(...names: readonly string[]): EnglishWord[] {
  const words = names.map((name) => {
    const word = wordByName(name);
    if (!word) throw new Error(`cec-unit-helpers: unknown word ${name}`);
    return word;
  });
  return [...new Map(words.map((w) => [w.word, w])).values()];
}

/** Topic words by topic, resolved to bank words. */
export function topicWords(...topics: (keyof typeof ENGLISH_TOPIC_WORDS)[]): EnglishWord[] {
  return topics.flatMap((t) =>
    ENGLISH_TOPIC_WORDS[t].map((name) => {
      const word = wordByName(name);
      if (!word) throw new Error(`cec-unit-helpers: topic ${t} references unknown word ${name}`);
      return word;
    }),
  );
}

/** One stage unit: `rounds` 10 for every appended stage (the plan's validated
 * '10 rounds, 2 of them review'; stages 1–8 stay 8), `kind: 'review'` for the
 * vocab reviews and the two alphabet-order stages. */
export function cecUnit(
  stage: number,
  title: string,
  skillIds: readonly EnglishSkillId[],
  words: readonly EnglishWord[],
  extra?: Pick<EnglishUnit, 'rounds' | 'kind' | 'block'>,
): EnglishUnit {
  return {
    id: `unit-${stage}`,
    stage,
    title,
    skillIds,
    words: [...new Map(words.map((w) => [w.word, w])).values()],
    items: [],
    ...extra,
  };
}
