import { describe, expect, it } from 'vitest';
import { splitByLessonUnit } from './look-wb-item-rules';
import { VALUE_CHECK_UNITS } from './look-wb-kind-support';
import { bankWordsIn, earliestStage } from './look-wb-stage-gate-helpers';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';
import { lookWbUnitForStage } from './look-wb-units';
import {
  VALUE_CHECK_FIRST_STAGE,
  VALUE_CHECK_SCENES,
  VALUE_WORDS,
  valueCheckPrompt,
} from './look-wb-value-check';

describe('value-check scenes (written content)', () => {
  it('has a varied pool from the first value-check stage', () => {
    expect(VALUE_CHECK_FIRST_STAGE).toBe(2);
    expect(VALUE_CHECK_SCENES.length).toBeGreaterThanOrEqual(24);
    expect(VALUE_CHECK_SCENES.filter((scene) => scene.minStage <= 2).length).toBeGreaterThanOrEqual(
      3,
    );
    const keys = VALUE_CHECK_SCENES.map(
      (scene) => `${valueCheckPrompt(scene)}|${scene.options[0].word}|${scene.options[0].picture}`,
    );
    expect(new Set(keys).size).toBe(keys.length);
    for (const scene of VALUE_CHECK_SCENES) {
      expect(scene.minStage).toBeGreaterThanOrEqual(VALUE_CHECK_FIRST_STAGE);
      expect(scene.options).toHaveLength(3);
    }
  });

  it('every scheduled lesson has scenes about its own unit', () => {
    for (const row of LOOK_WB_STAGE_TABLE.filter((r) => r.kind === 'lesson')) {
      const unit = row.wordUnits[0] as number;
      if (!VALUE_CHECK_UNITS.includes(unit)) continue;
      const pool = VALUE_CHECK_SCENES.filter((scene) => scene.minStage <= row.stage);
      const own =
        splitByLessonUnit(lookWbUnitForStage(row.stage), pool, (scene) => scene.options[0].word)
          ?.own.length ?? 0;
      expect(own, `stage ${row.stage}`).toBeGreaterThanOrEqual(2);
    }
  });

  it('each prompt names a glossed value word and the hint is short and American', () => {
    for (const scene of VALUE_CHECK_SCENES) {
      expect(valueCheckPrompt(scene)).toBe(`Who is ${scene.value}?`);
      expect(VALUE_WORDS[scene.value], scene.value).toBeTruthy();
      expect(scene.hint.split(' ').length, scene.hint).toBeLessThanOrEqual(6);
      expect(scene.hint).not.toMatch(/colour|favourite|\bmum\b|trainers/i);
      expect(earliestStage(bankWordsIn(scene.hint)), scene.hint).toBeLessThanOrEqual(
        scene.minStage,
      );
    }
  });

  it('uses only option words taught by its stage, starting no earlier than it must', () => {
    for (const scene of VALUE_CHECK_SCENES) {
      const words = scene.options.map((option) => option.word);
      expect(earliestStage(words), valueCheckPrompt(scene)).toBeLessThanOrEqual(scene.minStage);
      expect(
        words.some((word) => earliestStage([word]) === scene.minStage),
        `${valueCheckPrompt(scene)} ${words.join(',')}`,
      ).toBe(true);
    }
  });

  it('shows three unlike drawn scenes with unlike focus words', () => {
    for (const scene of VALUE_CHECK_SCENES) {
      expect(new Set(scene.options.map((option) => option.word)).size).toBe(3);
      expect(new Set(scene.options.map((option) => option.picture)).size).toBe(3);
      for (const option of scene.options) {
        expect(option.picture.startsWith('data:image/svg+xml,'), option.word).toBe(true);
      }
    }
  });
});
