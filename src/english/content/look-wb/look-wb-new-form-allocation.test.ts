// The conditional-replacement rule for new workbook forms: a lesson keeps its length, a new
// form may only take a round from an old form that appeared at least twice in that lesson, so
// every old form keeps at least one round, and each new form appears at most once per lesson.
// The baseline below is the lesson script as it stood before any new form arrived.
import { describe, expect, it } from 'vitest';
import { PICTURE_FILL_UNITS } from './look-wb-kind-support';
import { lookWbStageScript } from './look-wb-stage-scripts';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';

/** Forms added after the baseline; everything else is an old form. */
const NEW_KINDS: readonly string[] = ['place-sticker', 'color-by-text', 'value-check', 'case-pair'];

/** Kind counts of a lesson on the baseline script (8 rounds). */
function baselineKinds(unit: number, stage: number): Map<string, number> {
  const kinds = new Map<string, number>();
  const add = (kind: string) => kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
  add('match-pairs'); // L1 words
  add('listen-pick-picture'); // L1 words
  add(PICTURE_FILL_UNITS.includes(unit) ? 'fill-pattern' : 'true-false'); // L2 grammar
  add(stage >= 6 ? 'number-pictures' : 'order-words'); // L3 reading
  add('match-pairs'); // L3 sentence match
  add('true-false'); // L4 grammar check
  add(unit <= 6 ? 'letter-pick' : 'order-words'); // L5 phonics
  add('sentence-builder'); // L6 value
  return kinds;
}

describe('new workbook forms replace only a duplicated old form', () => {
  const lessons = LOOK_WB_STAGE_TABLE.filter((row) => row.kind === 'lesson');

  it('every lesson keeps its baseline length', () => {
    for (const row of lessons) {
      expect(lookWbStageScript(row).length, `stage ${row.stage}`).toBe(8);
    }
  });

  it('no old form disappears from a lesson, and each new form appears at most once', () => {
    for (const row of lessons) {
      const unit = row.wordUnits[0] as number;
      const baseline = baselineKinds(unit, row.stage);
      const kinds = lookWbStageScript(row).map((slot) => slot.kind);
      for (const oldKind of baseline.keys()) {
        expect(kinds, `stage ${row.stage} (U${unit}) keeps ${oldKind}`).toContain(oldKind);
      }
      for (const newKind of NEW_KINDS) {
        const count = kinds.filter((kind) => kind === newKind).length;
        expect(count, `stage ${row.stage} (U${unit}) ${newKind} at most once`).toBeLessThanOrEqual(
          1,
        );
      }
    }
  });

  it('a new form only takes a round from an old form that was duplicated', () => {
    for (const row of lessons) {
      const unit = row.wordUnits[0] as number;
      const baseline = baselineKinds(unit, row.stage);
      const kinds = lookWbStageScript(row).map((slot) => slot.kind);
      const taken = [...baseline.entries()]
        .filter(([kind, count]) => kinds.filter((k) => k === kind).length < count)
        .map(([kind]) => kind);
      for (const kind of taken) {
        expect(
          baseline.get(kind),
          `stage ${row.stage} (U${unit}) ${kind} was duplicated`,
        ).toBeGreaterThanOrEqual(2);
      }
    }
  });
});
