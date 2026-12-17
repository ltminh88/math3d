// Place-sticker generator (LOOK workbook, pure): one written scene the stage has the words for
// (its `minStage`; the Starter stage has none and throws), its three stickers and three places
// shuffled. A lesson mostly puts a sticker by its own unit's word.
import { pick, type Rng, shuffle } from '../../../learning/seeded-rng';
import { lookWordByName } from '../../content/look/look-units';
import { contentStageOf } from '../../content/look-ex/look-ex-stage-table';
import { lessonDrawPool } from '../../content/look-wb/look-wb-item-rules';
import {
  PLACE_STICKER_SCENES,
  type PlaceStickerPlace,
  placeStickerInstruction,
  placeStickerPhrase,
} from '../../content/look-wb/look-wb-place-sticker';
import type { EnglishItem, EnglishSkillId, EnglishUnit } from '../../english-types';

function pictureOf(word: string): string {
  const picture = lookWordByName(word)?.picture;
  if (!picture) throw new Error(`place-sticker: no LOOK picture for "${word}"`);
  return picture;
}

export function placeStickerItem(
  skillId: EnglishSkillId,
  unit: EnglishUnit,
  rng: Rng,
): EnglishItem {
  const pool = PLACE_STICKER_SCENES.filter((scene) => scene.minStage <= contentStageOf(unit));
  if (pool.length === 0) {
    throw new Error(`place-sticker: no place-sticker scene for workbook stage ${unit.stage}`);
  }
  const scene = pick(
    rng,
    lessonDrawPool(unit, pool, (candidate) => candidate.focus, rng),
  );
  const stickers = shuffle(rng, [scene.sticker, ...scene.stickerDistractors]).map((word) => ({
    word,
    picture: pictureOf(word),
  }));
  const shownPlaces: readonly PlaceStickerPlace[] = shuffle(rng, [
    scene.place,
    ...scene.placeDistractors,
  ]);
  const places = shownPlaces.map((place) => ({
    phrase: placeStickerPhrase(place),
    anchor: place.anchor,
    picture: pictureOf(place.anchor),
  }));
  return {
    kind: 'place-sticker',
    skillId,
    source: 'own',
    instruction: placeStickerInstruction(scene),
    stickers,
    places,
    answerSticker: stickers.findIndex((sticker) => sticker.word === scene.sticker),
    answerPlace: places.findIndex((place) => place.phrase === placeStickerPhrase(scene.place)),
  };
}
