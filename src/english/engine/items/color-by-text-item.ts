// Color-by-text generator (LOOK workbook, pure): one written scene the stage has the words for
// (its `minStage`; the Starter stage has none and throws), its three colors and three objects
// shuffled. A lesson mostly colors a thing from its own unit.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import { contentStageOf } from '../../content/look-ex/look-ex-stage-table';
import {
  COLOR_BY_TEXT_SCENES,
  colorByTextSentence,
} from '../../content/look-wb/look-wb-color-by-text';
import { lessonDrawPool } from '../../content/look-wb/look-wb-item-rules';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

function pictureOf(word: string): string {
  const picture = lookWordByName(word)?.picture;
  if (!picture) throw new Error(`color-by-text: no LOOK picture for "${word}"`);
  return picture;
}

export function colorByTextItem(skillId: EnglishSkillId, unit: EnglishUnit, rng: Rng): EnglishItem {
  const pool = COLOR_BY_TEXT_SCENES.filter((scene) => scene.minStage <= contentStageOf(unit));
  if (pool.length === 0) {
    throw new Error(`color-by-text: no color-by-text scene for workbook stage ${unit.stage}`);
  }
  const scene = pick(
    rng,
    lessonDrawPool(unit, pool, (candidate) => candidate.object, rng),
  );
  const colors = shuffle(rng, [scene.color, ...scene.colorDistractors]).map((word) => ({
    word,
    picture: pictureOf(word),
  }));
  const objects = shuffle(rng, [scene.object, ...scene.objectDistractors]).map((word) => ({
    word,
    picture: pictureOf(word),
  }));
  return {
    kind: 'color-by-text',
    skillId,
    source: 'own',
    sentence: colorByTextSentence(scene),
    colors,
    objects,
    answerColor: colors.findIndex((color) => color.word === scene.color),
    answerObject: objects.findIndex((object) => object.word === scene.object),
  };
}
