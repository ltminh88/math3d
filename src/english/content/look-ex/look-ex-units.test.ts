// The extra book's 57 stage units: lesson stages play 10 rounds, review / Reading Extra / Bonus
// stages 8, and every round follows the kinds of its book section. Without a pack each round
// must still generate from the LOOK content the stage has taught, at every tier.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { generateItem } from '../../engine/item-generators';
import { lookExStageKinds } from './look-ex-stage-kinds';
import { LOOK_EX_STAGE_TABLE } from './look-ex-stage-table';
import { LOOK_EX_UNITS, lookExUnitForStage } from './look-ex-units';

/** The engine kind a book-section kind plays as (spelling lays letter tiles, sentence
 * ordering builds with a picture: no plain word order). */
const ENGINE_KIND: Readonly<Record<string, string>> = {
  'spell-letters': 'order-words',
  'order-words': 'sentence-builder',
};

/** Own-written filler kinds that take rounds past the per-slot cap. */
const FILLER_KINDS: readonly string[] = [
  'match-pairs',
  'order-words',
  'sentence-builder',
  'true-false',
  'letter-pick',
  'read-and-answer',
];

describe('look-ex units', () => {
  it('has 57 units in stage order with the section titles', () => {
    expect(LOOK_EX_UNITS).toHaveLength(57);
    expect(LOOK_EX_UNITS.map((u) => u.stage)).toEqual(Array.from({ length: 57 }, (_, i) => i + 1));
    expect(lookExUnitForStage(1).title).toBe('Starter · 1&2');
    expect(lookExUnitForStage(11).title).toBe('Ôn U1&2');
    expect(lookExUnitForStage(20).title).toBe('Reading Extra 1');
    expect(lookExUnitForStage(57).title).toBe('Bonus School Trip');
    expect(() => lookExUnitForStage(58)).toThrow();
  });

  it('each stage borrows the workbook content pools of its unit', () => {
    expect(LOOK_EX_STAGE_TABLE.map((row) => row.contentStage)).toEqual([
      1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 8, 8, 8, 8, 9, 9, 9, 9, 10, 11,
      11, 11, 11, 12, 12, 12, 12, 13, 14, 14, 14, 14, 15, 15, 15, 15, 16, 17, 17, 17, 17, 18, 18,
      18, 18, 19, 19,
    ]);
  });

  it('lesson stages play 10 rounds, review and extra stages 8', () => {
    for (const row of LOOK_EX_STAGE_TABLE) {
      const unit = lookExUnitForStage(row.stage);
      expect(unit.rounds, `stage ${row.stage}`).toBe(
        row.kind === 'lesson' || row.kind === 'starter' ? 10 : 8,
      );
      expect(unit.script, `stage ${row.stage}`).toHaveLength(unit.rounds ?? 0);
    }
  });

  it('every round kind comes from its book section, each section kind played at least once', () => {
    for (const row of LOOK_EX_STAGE_TABLE) {
      const unit = lookExUnitForStage(row.stage);
      const played = (unit.script ?? []).map((slot) => slot.kind);
      const section = lookExStageKinds(row.stage).map(([kind]) => ENGINE_KIND[kind] ?? kind);
      for (const kind of played)
        expect([...section, ...FILLER_KINDS], `stage ${row.stage}`).toContain(kind);
      for (const kind of section) expect(played, `stage ${row.stage}`).toContain(kind);
    }
  });

  it('every round generates its own item without a pack, at every tier', () => {
    for (const unit of LOOK_EX_UNITS) {
      for (const slot of unit.script ?? []) {
        for (const tier of [1, 2, 3] as SkillTier[]) {
          for (let seed = 1; seed <= 12; seed++) {
            const own = slot.ownFallback ?? slot;
            const item = generateItem(
              own.skillId,
              own.kind,
              tier,
              unit,
              mulberry32(seed * 7919 + unit.stage),
              {
                ...(slot.pictureFill && !slot.ownFallback ? { pictureFill: true } : {}),
                ...(slot.trueFalseLayout ? { trueFalseLayout: slot.trueFalseLayout } : {}),
              },
            );
            expect(item.kind, `stage ${unit.stage} ${slot.skillId}`).toBe(own.kind);
            expect(item.skillId).toBe(own.skillId);
          }
        }
      }
    }
  });

  it('no slot takes more than 4 of 10 rounds (3 of 8)', () => {
    for (const unit of LOOK_EX_UNITS) {
      const counts = new Map<string, number>();
      for (const slot of unit.script ?? []) {
        const key = `${slot.skillId}/${slot.kind}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      const cap = unit.rounds === 10 ? 4 : 3;
      for (const [key, n] of counts)
        expect(n, `stage ${unit.stage} ${key}`).toBeLessThanOrEqual(cap);
    }
  });

  it('sentence matching, picture fills and builder rounds follow the pack forms', () => {
    const slotsOf = (stage: number) => lookExUnitForStage(stage).script ?? [];
    for (const stage of [2, 17, 25, 27, 29, 35, 47])
      expect(
        slotsOf(stage).some((s) => s.skillId === 'en-lwb-sentence-match'),
        `stage ${stage}`,
      ).toBe(true);
    expect(slotsOf(1).some((s) => s.skillId === 'en-lwb-sentence-match')).toBe(true);
    expect(slotsOf(33).some((s) => s.skillId === 'en-lwb-sentence-match')).toBe(true);
    expect(slotsOf(34).some((s) => s.kind === 'listen-pick-picture')).toBe(false);
    for (const unit of LOOK_EX_UNITS)
      for (const slot of unit.script ?? []) {
        if (slot.kind === 'fill-pattern')
          expect(slot.pictureFill, `stage ${unit.stage}`).toBe(true);
        if (slot.kind === 'order-words') expect(slot.skillId).toBe('en-lwb-spell');
      }
  });

  it('a stage only carries words its unit has taught by then', () => {
    const starter = lookExUnitForStage(1).words.map((w) => w.word);
    expect(starter).toContain('red');
    expect(starter).not.toContain('pen');
    const unit1 = lookExUnitForStage(3).words.map((w) => w.word);
    expect(unit1).toContain('pen');
    expect(lookExUnitForStage(57).words.length).toBeGreaterThan(unit1.length);
  });
});
