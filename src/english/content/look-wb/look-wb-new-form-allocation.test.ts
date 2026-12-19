// The conditional-replacement rule for new workbook forms: a script keeps its length, a new
// form may only take a round from an old form that appeared at least twice in that script, so
// every old form keeps at least one round, and each new form appears at most once per script.
// The baselines below are the lesson and review scripts before any new form arrived.
import { describe, expect, it } from 'vitest';
import { PICTURE_FILL_UNITS } from './look-wb-kind-support';
import { lookWbStageScript } from './look-wb-stage-scripts';
import { LOOK_WB_STAGE_TABLE } from './look-wb-stage-table';

/** Forms added after the baseline; everything else is an old form. */
const NEW_KINDS: readonly string[] = ['place-sticker', 'color-by-text', 'value-check', 'case-pair'];

/** The author's exception: value-check takes the sentence-builder round in these units. */
const VALUE_CHECK_UNITS: readonly number[] = [1, 2, 3, 5, 6, 7, 9, 10, 11];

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

/** Kind counts of a review on the baseline script (10 rounds). */
function baselineReviewKinds(units: readonly number[], stage: number): Map<string, number> {
  const kinds = new Map<string, number>();
  const add = (kind: string) => kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
  add('word-search');
  add('order-words'); // spelling
  add('letter-pick');
  add('true-false');
  add('match-pairs'); // sentence match
  add('word-search');
  add('order-words'); // spelling
  add('read-and-answer');
  add('true-false');
  const block = (stage - 1) / 3;
  const fillUnit = [units[1], units[0]].find(
    (unit) => unit !== undefined && PICTURE_FILL_UNITS.includes(unit),
  );
  add(block % 2 === 1 && fillUnit !== undefined ? 'fill-pattern' : 'number-pictures');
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
        if (oldKind === 'sentence-builder' && VALUE_CHECK_UNITS.includes(unit)) continue;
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
        .filter(([kind]) => !(kind === 'sentence-builder' && VALUE_CHECK_UNITS.includes(unit)))
        .map(([kind]) => kind);
      for (const kind of taken) {
        expect(
          baseline.get(kind),
          `stage ${row.stage} (U${unit}) ${kind} was duplicated`,
        ).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('every review keeps its baseline length and every old form, new forms at most once', () => {
    for (const row of LOOK_WB_STAGE_TABLE.filter((r) => r.kind === 'review')) {
      const baseline = baselineReviewKinds(row.wordUnits, row.stage);
      const kinds = lookWbStageScript(row).map((slot) => slot.kind);
      expect(kinds.length, `stage ${row.stage} length`).toBe(10);
      for (const oldKind of baseline.keys()) {
        expect(kinds, `stage ${row.stage} keeps ${oldKind}`).toContain(oldKind);
      }
      for (const newKind of NEW_KINDS) {
        const count = kinds.filter((kind) => kind === newKind).length;
        expect(count, `stage ${row.stage} ${newKind} at most once`).toBeLessThanOrEqual(1);
      }
      const taken = [...baseline.entries()]
        .filter(([kind, count]) => kinds.filter((k) => k === kind).length < count)
        .map(([kind]) => kind);
      for (const kind of taken) {
        expect(
          baseline.get(kind),
          `stage ${row.stage} ${kind} was duplicated`,
        ).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('case-pair runs once in each of reviews 1-3 and in no other stage', () => {
    for (const row of LOOK_WB_STAGE_TABLE) {
      const count = lookWbStageScript(row).filter((slot) => slot.kind === 'case-pair').length;
      expect(count, `stage ${row.stage}`).toBe([4, 7, 10].includes(row.stage) ? 1 : 0);
    }
  });
});
