import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { englishItemFingerprint } from '../../engine/english-item-fingerprint';
import { buildLookExOwnItem } from '../../engine/look-ex-own-item';
import { drawLookExOwnItem, fitsPlannedRound } from '../../engine/look-ex-own-item-draw';
import { LOOK_EX_OWN_ITEMS } from './look-ex-own-items';
import { expectOwnItemSentenceRules, expectOwnItemTargets } from './look-ex-own-items-test-helpers';
import { LOOK_EX_OWN_ITEMS_THIN_STAGES } from './look-ex-own-items-thin-stages';
import { lookExUnitForStage } from './look-ex-units';

/** New items per stage: [read, builder, plain fill, picture fill]. */
const CELLS: Readonly<Record<number, readonly [number, number, number, number]>> = {
  1: [0, 0, 0, 8],
  4: [33, 0, 0, 10],
  5: [0, 0, 0, 11],
  12: [0, 7, 0, 24],
  13: [0, 10, 0, 24],
  14: [0, 0, 0, 32],
  17: [44, 0, 0, 0],
  28: [0, 0, 0, 29],
  43: [0, 0, 0, 24],
};

const targets = Object.fromEntries(
  Object.entries(CELLS).map(([stage, cells]) => [stage, cells.reduce((sum, n) => sum + n, 0)]),
);

describe('thin extra-book stages', () => {
  it('holds exactly the missing cells', () => {
    for (const [stage, [read, builder, fill, picture]] of Object.entries(CELLS)) {
      const entries = LOOK_EX_OWN_ITEMS_THIN_STAGES.filter((e) => e.stage === Number(stage));
      const count = (kind: string, pictured?: boolean) =>
        entries.filter(
          (e) =>
            e.kind === kind &&
            (pictured === undefined ||
              (e.kind === 'fill-pattern' && (e.pictureWord !== undefined) === pictured)),
        ).length;
      expect(count('read-and-answer'), `stage ${stage} read`).toBe(read);
      expect(count('sentence-builder'), `stage ${stage} builder`).toBe(builder);
      expect(count('fill-pattern', false), `stage ${stage} fill`).toBe(fill);
      expect(count('fill-pattern', true), `stage ${stage} picture fill`).toBe(picture);
      expect(entries.length, `stage ${stage} total`).toBe(read + builder + fill + picture);
    }
  });

  it('every entry is reachable, drawable and keeps the sentence rules', () => {
    expectOwnItemTargets(LOOK_EX_OWN_ITEMS_THIN_STAGES, targets);
    expectOwnItemSentenceRules(LOOK_EX_OWN_ITEMS_THIN_STAGES);
    for (const entry of LOOK_EX_OWN_ITEMS_THIN_STAGES) {
      const unit = lookExUnitForStage(entry.stage);
      const slot = (unit.script ?? []).find((s) => fitsPlannedRound(entry, s, unit));
      expect(slot, `stage ${entry.stage} slot`).toBeDefined();
      if (!slot) continue;
      const seen = LOOK_EX_OWN_ITEMS.filter(
        (other) => other !== entry && fitsPlannedRound(other, slot, unit),
      ).map((other) => englishItemFingerprint(buildLookExOwnItem(other, 1, mulberry32(1))));
      const drawn = drawLookExOwnItem(
        { ...slot, source: 'own' } as Parameters<typeof drawLookExOwnItem>[0],
        1,
        unit,
        mulberry32(5),
        seen,
      );
      expect(drawn?.fingerprint, `stage ${entry.stage} ${entry.kind} drawn`).toBe(
        englishItemFingerprint(buildLookExOwnItem(entry, 1, mulberry32(1))),
      );
    }
  });
});
