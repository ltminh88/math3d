// Look per-unit stage helpers (Phase 2B): the unit builder the 7
// `look-units-block-*.ts` files share, so a block file lists only its own
// stages — the same shape as the `unit` builder `look-units.ts` used for
// stages 1–8 (that file now uses this builder too).
import type { EnglishSkillId, EnglishUnit, EnglishWord } from '../../english-types';

/** One stage unit: `rounds` defaults to 8 (the book default); reading
 * stages set 6, block reviews 10. `kind: 'unit'` for the words stages,
 * `kind: 'reading'` for the reading stages, `kind: 'review'` for the block
 * reviews; pattern stages set no kind. `block` groups the block on the map
 * replay list. */
export function lookUnit(
  stage: number,
  title: string,
  skillIds: readonly EnglishSkillId[],
  words: readonly EnglishWord[],
  extra?: Pick<EnglishUnit, 'rounds' | 'kind' | 'block'>,
): EnglishUnit {
  return {
    id: `look-unit-${stage}`,
    stage,
    title,
    skillIds,
    words: [...new Map(words.map((w) => [w.word, w])).values()],
    items: [],
    ...extra,
  };
}
