// Sentence-builder generator (LOOK workbook, pure): one written sentence the stage has the words
// for, as word cards in sentence order (the board shuffles them), with its picture. Two forms: the
// picture helps while building, or it shows once the sentence is built. A lesson mostly builds a
// sentence about its own unit.
import { pick, type Rng } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import { contentStageOf } from '../../content/look-ex/look-ex-stage-table';
import { BUILDER_SENTENCES } from '../../content/look-wb/look-wb-builder-sentences';
import { lessonDrawPool } from '../../content/look-wb/look-wb-item-rules';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

export function sentenceBuilderItem(
  skillId: EnglishSkillId,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  const pool = BUILDER_SENTENCES.filter((entry) => entry.minStage <= contentStageOf(unit));
  if (pool.length === 0) {
    throw new Error(`sentence-builder: no sentence for workbook stage ${unit.stage}`);
  }
  const entry = pick(
    rng,
    lessonDrawPool(unit, pool, (e) => e.word, rng),
  );
  const picture = lookWordByName(entry.word)?.picture;
  if (!picture) throw new Error(`sentence-builder: no LOOK picture for "${entry.word}"`);
  return {
    kind: 'sentence-builder',
    skillId,
    source: 'own',
    cards: [...entry.cards],
    picture,
    showPicture: rng() < 0.5,
  };
}
