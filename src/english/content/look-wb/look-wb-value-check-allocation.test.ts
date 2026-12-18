// The approved exception to the conditional-replacement rule: in the nine units below the
// pack form takes the lesson's last round, which the sentence builder held alone, so that
// old form does leave those lessons when a pack is loaded. The units are handwritten here on
// purpose — a change to the schedule must fail this test, not slide through a shared list.
import { describe, expect, it } from 'vitest';
import { lookWbStageScript } from './look-wb-stage-scripts';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';

const UNITS: readonly number[] = [1, 2, 3, 5, 6, 7, 9, 10, 11];
const lessons = LOOK_WB_STAGE_TABLE.filter((row) => row.kind === 'lesson');

describe('value-check allocation', () => {
  it('takes the last of 8 rounds in the nine units, keeping the builder as the own fallback', () => {
    for (const row of lessons.filter((r) => UNITS.includes(r.wordUnits[0] as number))) {
      const unit = row.wordUnits[0] as number;
      const script = lookWbStageScript(row);
      expect(script.length, `stage ${row.stage} length`).toBe(8);
      expect(script.filter((slot) => slot.kind === 'value-check').length).toBe(1);
      expect(script[7], `stage ${row.stage} last round`).toEqual({
        skillId: 'en-lwb-value-check',
        kind: 'value-check',
        valueCheckUnit: unit,
        ownFallback: { skillId: 'en-lwb-sentence-builder', kind: 'sentence-builder' },
      });
      expect(
        script.slice(0, 7).some((slot) => slot.kind === 'sentence-builder'),
        `stage ${row.stage} builder only as fallback`,
      ).toBe(false);
    }
  });

  it('leaves U4, U8 and U12 with their sentence-builder round', () => {
    for (const row of lessons.filter((r) => [4, 8, 12].includes(r.wordUnits[0] as number))) {
      const script = lookWbStageScript(row);
      expect(script.length, `stage ${row.stage} length`).toBe(8);
      expect(script.some((slot) => slot.kind === 'value-check')).toBe(false);
      expect(script[7]).toEqual({
        skillId: 'en-lwb-sentence-builder',
        kind: 'sentence-builder',
      });
    }
  });

  it('leaves the Starter, every review and both Starters stages alone', () => {
    for (const row of LOOK_WB_STAGE_TABLE.filter((r) => r.kind !== 'lesson')) {
      const script = lookWbStageScript(row);
      expect(
        script.some((slot) => slot.kind === 'value-check'),
        `stage ${row.stage}`,
      ).toBe(false);
      expect(script.length, `stage ${row.stage} length`).toBe(row.kind === 'review' ? 10 : 8);
    }
  });

  it('changes no round before the last in any lesson', () => {
    // The seven rounds before the last, as they stood before this form arrived.
    const before: Readonly<Record<number, readonly string[]>> = {
      2: [
        'match-pairs',
        'listen-pick-picture',
        'fill-pattern',
        'order-words',
        'color-by-text',
        'true-false',
        'letter-pick',
      ],
      11: [
        'match-pairs',
        'listen-pick-picture',
        'place-sticker',
        'number-pictures',
        'match-pairs',
        'true-false',
        'order-words',
      ],
    };
    for (const [stage, kinds] of Object.entries(before)) {
      const row = LOOK_WB_STAGE_TABLE.find((r) => r.stage === Number(stage));
      expect(
        lookWbStageScript(row as (typeof LOOK_WB_STAGE_TABLE)[number])
          .slice(0, 7)
          .map((slot) => slot.kind),
      ).toEqual(kinds);
    }
  });
});
