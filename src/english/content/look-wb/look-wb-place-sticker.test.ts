import { describe, expect, it } from 'vitest';
import { lookWordByName } from '../look/look-units';
import { splitByLessonUnit } from './look-wb-item-rules';
import { PLACE_STICKER_FIRST_STAGE } from './look-wb-kind-support';
import { lookAlike } from './look-wb-look-alike-families';
import {
  PLACE_STICKER_SCENES,
  placeStickerInstruction,
  placeStickerPhrase,
} from './look-wb-place-sticker';
import { bankWordsIn, earliestStage } from './look-wb-stage-gate-helpers';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';
import { lookWbUnitForStage } from './look-wb-units';

const sceneWords = (scene: (typeof PLACE_STICKER_SCENES)[number]): string[] => [
  scene.focus,
  scene.sticker,
  ...scene.stickerDistractors,
  scene.place.anchor,
  ...scene.placeDistractors.map((place) => place.anchor),
];

describe('place-sticker scenes (written content)', () => {
  it('has a varied pool from the first place-sticker stage', () => {
    expect(PLACE_STICKER_FIRST_STAGE).toBe(2);
    expect(PLACE_STICKER_SCENES.length).toBeGreaterThanOrEqual(36);
    expect(
      PLACE_STICKER_SCENES.filter((scene) => scene.minStage <= 2).length,
    ).toBeGreaterThanOrEqual(6);
    const instructions = PLACE_STICKER_SCENES.map(placeStickerInstruction);
    expect(new Set(instructions).size).toBe(instructions.length);
    for (const scene of PLACE_STICKER_SCENES) {
      expect(scene.minStage).toBeGreaterThanOrEqual(PLACE_STICKER_FIRST_STAGE);
      expect(scene.stickerDistractors).toHaveLength(2);
      expect(scene.placeDistractors).toHaveLength(2);
    }
  });

  it('every lesson but the activity-phrase lesson has scenes about its own unit', () => {
    for (const row of LOOK_WB_STAGE_TABLE.filter((r) => r.kind === 'lesson')) {
      const pool = PLACE_STICKER_SCENES.filter((scene) => scene.minStage <= row.stage);
      const own =
        splitByLessonUnit(lookWbUnitForStage(row.stage), pool, (scene) => scene.focus)?.own
          .length ?? 0;
      // The last lesson teaches activity phrases, not a placeable thing; it reviews earlier ones.
      expect(own, `stage ${row.stage}`).toBeGreaterThanOrEqual(row.stage === 18 ? 0 : 2);
    }
  });

  it('each command is short, American, and names its sticker and place', () => {
    for (const scene of PLACE_STICKER_SCENES) {
      const instruction = placeStickerInstruction(scene);
      expect(instruction).toBe(`Put the ${scene.sticker} ${placeStickerPhrase(scene.place)}.`);
      expect(instruction.split(' ').length, instruction).toBeLessThanOrEqual(8);
      expect(instruction).not.toMatch(/colour|favourite|\bmum\b|trainers/i);
      expect(bankWordsIn(instruction)).toContain(scene.sticker);
      expect(bankWordsIn(instruction)).toContain(scene.place.anchor);
    }
  });

  it('uses only words taught by its stage, starting no earlier than it must', () => {
    for (const scene of PLACE_STICKER_SCENES) {
      const needed = [...new Set(sceneWords(scene))];
      expect(earliestStage(needed), placeStickerInstruction(scene)).toBeLessThanOrEqual(
        scene.minStage,
      );
      if (scene.minStage < 18) {
        expect(
          needed.some((word) => earliestStage([word]) === scene.minStage),
          placeStickerInstruction(scene),
        ).toBe(true);
      }
    }
  });

  it('shows three unlike stickers and three unlike places, each with a picture', () => {
    for (const scene of PLACE_STICKER_SCENES) {
      const stickers = [scene.sticker, ...scene.stickerDistractors];
      const places = [scene.place, ...scene.placeDistractors];
      expect(new Set(stickers).size).toBe(3);
      expect(new Set(places.map(placeStickerPhrase)).size).toBe(3);
      expect(new Set(places.map((place) => place.anchor)).size).toBe(3);
      // No word is both a sticker and a place anchor: the child could otherwise read the
      // command two ways (a sticker that is also one of the places it might go).
      for (const word of stickers) {
        expect(
          places.map((place) => place.anchor),
          word,
        ).not.toContain(word);
      }
      for (const word of [...stickers, ...places.map((place) => place.anchor)]) {
        expect(lookWordByName(word)?.picture, word).toBeTruthy();
      }
      expect(new Set(stickers.map((word) => lookWordByName(word)?.picture)).size).toBe(3);
      expect(new Set(places.map((place) => lookWordByName(place.anchor)?.picture)).size).toBe(3);
      for (const words of [stickers, places.map((place) => place.anchor)]) {
        expect(
          words.some((a, i) => words.some((b, j) => i < j && lookAlike(a, b))),
          words.join(', '),
        ).toBe(false);
      }
    }
  });
});
