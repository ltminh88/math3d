// Value-check generator (LOOK workbook, pure): one written scene the stage has the words for
// (its `minStage`; the Starter stage has none and throws), its three drawn options shuffled.
// A lesson mostly shows a scene about its own unit.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import { lessonDrawPool } from '../../content/look-wb/look-wb-item-rules';
import { VALUE_CHECK_SCENES, valueCheckPrompt } from '../../content/look-wb/look-wb-value-check';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

export function valueCheckItem(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): EnglishItem {
  const pool = VALUE_CHECK_SCENES.filter((scene) => scene.minStage <= unit.stage);
  if (pool.length === 0) {
    throw new Error(`value-check: no value-check scene for workbook stage ${unit.stage}`);
  }
  const scene = pick(
    rng,
    lessonDrawPool(unit, pool, (candidate) => candidate.options[0].word, rng),
  );
  const options = shuffle(rng, [...scene.options]);
  return {
    kind: 'value-check',
    skillId,
    source: 'own',
    prompt: valueCheckPrompt(scene),
    value: scene.value,
    hint: scene.hint,
    options,
    answer: options.indexOf(scene.options[0]),
  };
}
