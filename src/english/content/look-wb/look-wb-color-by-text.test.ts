import { describe, expect, it } from 'vitest';
import { lookWordByName } from '../look/look-units';
import { LOOK_STARTER_COLORS } from '../look/look-word-bank-starter';
import {
  COLOR_BY_TEXT_FIRST_STAGE,
  COLOR_BY_TEXT_SCENES,
  colorByTextSentence,
} from './look-wb-color-by-text';
import { splitByLessonUnit } from './look-wb-item-rules';
import { COLOR_BY_TEXT_UNITS } from './look-wb-kind-support';
import { lookAlike } from './look-wb-look-alike-families';
import { bankWordsIn, earliestStage } from './look-wb-stage-gate-helpers';
import { lookWbStageScript } from './look-wb-stage-scripts';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';
import { lookWbUnitForStage } from './look-wb-units';

const COLOR_WORDS = new Set(LOOK_STARTER_COLORS.map((c) => c.word));
const sceneWords = (scene: (typeof COLOR_BY_TEXT_SCENES)[number]): string[] => [
  scene.object,
  ...scene.objectDistractors,
  scene.color,
  ...scene.colorDistractors,
];

describe('color-by-text scenes (written content)', () => {
  it('has a varied pool from the first color-by-text stage', () => {
    expect(COLOR_BY_TEXT_FIRST_STAGE).toBe(2);
    expect(COLOR_BY_TEXT_SCENES.length).toBeGreaterThanOrEqual(36);
    expect(
      COLOR_BY_TEXT_SCENES.filter((scene) => scene.minStage <= 2).length,
    ).toBeGreaterThanOrEqual(6);
    const sentences = COLOR_BY_TEXT_SCENES.map(colorByTextSentence);
    expect(new Set(sentences).size).toBe(sentences.length);
    for (const scene of COLOR_BY_TEXT_SCENES) {
      expect(scene.minStage).toBeGreaterThanOrEqual(COLOR_BY_TEXT_FIRST_STAGE);
      expect(scene.objectDistractors).toHaveLength(2);
      expect(scene.colorDistractors).toHaveLength(2);
    }
  });

  it('every scheduled lesson has scenes about its own unit', () => {
    for (const row of LOOK_WB_STAGE_TABLE.filter((r) => r.kind === 'lesson')) {
      const unit = row.wordUnits[0] as number;
      if (!COLOR_BY_TEXT_UNITS.includes(unit)) continue;
      const pool = COLOR_BY_TEXT_SCENES.filter((scene) => scene.minStage <= row.stage);
      const own =
        splitByLessonUnit(lookWbUnitForStage(row.stage), pool, (scene) => scene.object)?.own
          .length ?? 0;
      expect(own, `stage ${row.stage}`).toBeGreaterThanOrEqual(2);
    }
  });

  it('each sentence is short, American, and names its object and color', () => {
    for (const scene of COLOR_BY_TEXT_SCENES) {
      const sentence = colorByTextSentence(scene);
      expect(sentence).toBe(`The ${scene.object} is ${scene.color}.`);
      expect(sentence.split(' ').length, sentence).toBeLessThanOrEqual(6);
      expect(sentence).not.toMatch(/colour|favourite|\bmum\b|trainers/i);
      expect(bankWordsIn(sentence)).toContain(scene.object);
      expect(bankWordsIn(sentence)).toContain(scene.color);
      expect(COLOR_WORDS.has(scene.color), scene.color).toBe(true);
      for (const color of scene.colorDistractors) {
        expect(COLOR_WORDS.has(color), color).toBe(true);
      }
    }
  });

  it('uses only words taught by its stage, starting no earlier than it must', () => {
    for (const scene of COLOR_BY_TEXT_SCENES) {
      const needed = [...new Set(sceneWords(scene))];
      expect(earliestStage(needed), colorByTextSentence(scene)).toBeLessThanOrEqual(scene.minStage);
      expect(
        needed.some((word) => earliestStage([word]) === scene.minStage),
        colorByTextSentence(scene),
      ).toBe(true);
    }
  });

  it('shows three unlike objects and three unlike colors, each with a picture', () => {
    for (const scene of COLOR_BY_TEXT_SCENES) {
      const objects = [scene.object, ...scene.objectDistractors];
      const colors = [scene.color, ...scene.colorDistractors];
      expect(new Set(objects).size).toBe(3);
      expect(new Set(colors).size).toBe(3);
      for (const word of [...objects, ...colors]) {
        expect(lookWordByName(word)?.picture, word).toBeTruthy();
      }
      expect(new Set(objects.map((word) => lookWordByName(word)?.picture)).size).toBe(3);
      expect(new Set(colors.map((word) => lookWordByName(word)?.picture)).size).toBe(3);
      expect(
        objects.some((a, i) => objects.some((b, j) => i < j && lookAlike(a, b))),
        objects.join(', '),
      ).toBe(false);
    }
  });
});

describe('color-by-text lesson allocation', () => {
  it('runs in exactly the listed units; other lessons keep the sentence-match round', () => {
    const lessons = LOOK_WB_STAGE_TABLE.filter((row) => row.kind === 'lesson');
    const colorUnits = lessons
      .filter((row) => lookWbStageScript(row).some((slot) => slot.kind === 'color-by-text'))
      .map((row) => row.wordUnits[0] as number);
    expect(colorUnits).toEqual([...COLOR_BY_TEXT_UNITS]);
    for (const row of lessons) {
      const unit = row.wordUnits[0] as number;
      const script = lookWbStageScript(row);
      if (COLOR_BY_TEXT_UNITS.includes(unit)) {
        expect(
          script.some((slot) => slot.skillId === 'en-lwb-sentence-match'),
          `unit ${unit}`,
        ).toBe(false);
      } else {
        expect(script[4]?.skillId, `unit ${unit}`).toBe('en-lwb-sentence-match');
        expect(script[4]?.kind, `unit ${unit}`).toBe('match-pairs');
      }
    }
  });
});
