import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import type { SkillTier } from '../../../learning/skill-tiers';
import { generateItem } from '../../engine/item-generators';
import { kindsForSkill } from '../../engine/item-planner';
import type { EnglishScriptSlot } from '../../english-types';
import { COLOR_BY_TEXT_FIRST_STAGE } from './look-wb-color-by-text';
import {
  LOOK_WB_LAST_STAGE,
  NUMBER_PICTURES_STAGES,
  PICTURE_FILL_UNITS,
  SENTENCE_BUILDER_FIRST_STAGE,
  SENTENCE_MATCH_FIRST_STAGE,
  WORD_SEARCH_GRID_SIZES,
} from './look-wb-kind-support';
import { PLACE_STICKER_FIRST_STAGE } from './look-wb-place-sticker';
import { LOOK_WB_UNITS, lookWbUnitForStage } from './look-wb-units';

const STAGES = Array.from({ length: LOOK_WB_LAST_STAGE }, (_, i) => i + 1);
const REVIEW_STAGES = [4, 7, 10, 13, 16, 19];
const SEEDS = 50;

const scriptOf = (stage: number): readonly EnglishScriptSlot[] => {
  const script = lookWbUnitForStage(stage).script;
  if (!script) throw new Error(`stage ${stage} has no script`);
  return script;
};

const patternUnit = (slot: EnglishScriptSlot): number | null => {
  const match = /^en-look-u(\d+)-pattern$/.exec(slot.skillId);
  return match ? Number(match[1]) : null;
};

/** Whether `look-wb-kind-support` lets this slot run at this stage. */
function supportedAt(slot: EnglishScriptSlot, stage: number): boolean {
  if (slot.pictureFill) return PICTURE_FILL_UNITS.includes(patternUnit(slot) ?? -1);
  switch (slot.skillId) {
    case 'en-lwb-sentence-match':
      return stage >= SENTENCE_MATCH_FIRST_STAGE;
    case 'en-lwb-picture-order':
      return stage >= NUMBER_PICTURES_STAGES.first && stage <= NUMBER_PICTURES_STAGES.last;
    case 'en-lwb-word-search':
      return WORD_SEARCH_GRID_SIZES[stage] !== undefined;
    case 'en-lwb-sentence-builder':
      return stage >= SENTENCE_BUILDER_FIRST_STAGE;
    case 'en-lwb-place-sticker':
      return stage >= PLACE_STICKER_FIRST_STAGE;
    case 'en-lwb-color-by-text':
      return stage >= COLOR_BY_TEXT_FIRST_STAGE;
    case 'en-lwb-case-pair':
      return [4, 7, 10].includes(stage);
    default:
      return true;
  }
}

const label = (slot: EnglishScriptSlot): string =>
  `${slot.skillId}/${slot.kind}${slot.pictureFill ? '+picture' : ''}`;

describe('LOOK workbook stage scripts', () => {
  it('every stage has a script exactly as long as its rounds: 8, or 10 on a review', () => {
    for (const stage of STAGES) {
      const unit = lookWbUnitForStage(stage);
      const rounds = REVIEW_STAGES.includes(stage) ? 10 : 8;
      expect(unit.rounds, unit.title).toBe(rounds);
      expect(scriptOf(stage), unit.title).toHaveLength(rounds);
    }
  });

  it('every slot is a kind its skill makes, its skill is the unit’s, and the stage supports it', () => {
    for (const stage of STAGES) {
      const unit = lookWbUnitForStage(stage);
      for (const slot of scriptOf(stage)) {
        expect(kindsForSkill(slot.skillId), label(slot)).toContain(slot.kind);
        expect(unit.skillIds, `${unit.title} ${label(slot)}`).toContain(slot.skillId);
        expect(supportedAt(slot, stage), `stage ${stage} ${label(slot)}`).toBe(true);
      }
    }
  });

  it('every slot of every stage generates over 50 seeds at each tier', () => {
    for (const stage of STAGES) {
      const unit = lookWbUnitForStage(stage);
      for (const slot of scriptOf(stage)) {
        for (let seed = 0; seed < SEEDS; seed++) {
          const tier = ((seed % 3) + 1) as SkillTier;
          const own = slot.ownFallback ?? slot;
          const item = generateItem(own.skillId, own.kind, tier, unit, mulberry32(seed), {
            pictureFill: slot.pictureFill === true,
            trueFalseLayout: slot.trueFalseLayout,
          });
          expect(item.kind, `stage ${stage} ${label(slot)}`).toBe(own.kind);
        }
      }
    }
  });

  it('never schedules a round where help or a guess can pay: no plain fill, no word-order', () => {
    for (const stage of STAGES) {
      for (const slot of scriptOf(stage)) {
        if (slot.kind === 'fill-pattern') expect(slot.pictureFill, label(slot)).toBe(true);
        if (slot.kind === 'order-words') expect(slot.skillId).toBe('en-lwb-spell');
        expect(['listen-choose-sentence', 'trace-letter']).not.toContain(slot.kind);
      }
    }
  });

  it('a lesson has at most one true/false round before number-the-pictures starts', () => {
    for (const stage of [2, 3, 5]) {
      const rounds = scriptOf(stage).filter((s) => s.kind === 'true-false');
      expect(rounds.length, `stage ${stage}`).toBeLessThanOrEqual(stage === 5 ? 2 : 1);
    }
  });

  it('builds at most one sentence per stage, from stage 2 on', () => {
    for (const stage of STAGES) {
      const builders = scriptOf(stage).filter((s) => s.kind === 'sentence-builder');
      expect(builders.length, `stage ${stage}`).toBeLessThanOrEqual(1);
    }
  });

  it('a lesson stage follows the lesson rhythm, swapping what its stage cannot run', () => {
    const kinds = (stage: number) => scriptOf(stage).map(label);
    expect(kinds(2)).toEqual([
      'en-look-u1-words/match-pairs',
      'en-look-u1-words/listen-pick-picture',
      'en-look-u1-pattern/fill-pattern+picture',
      'en-lwb-spell/order-words',
      'en-lwb-color-by-text/color-by-text',
      'en-lwb-true-false/true-false',
      'en-look-phonics-initial/letter-pick',
      'en-lwb-value-check/value-check',
    ]);
    expect(kinds(18)).toEqual([
      'en-look-u12-words/match-pairs',
      'en-look-u12-words/listen-pick-picture',
      'en-lwb-place-sticker/place-sticker',
      'en-lwb-picture-order/number-pictures',
      'en-lwb-sentence-match/match-pairs',
      'en-lwb-true-false/true-false',
      'en-lwb-spell/order-words',
      'en-lwb-sentence-builder/sentence-builder',
    ]);
  });

  it('a review stage has two word searches, spellings and one first-letter round', () => {
    for (const stage of REVIEW_STAGES) {
      const count = (kind: string) => scriptOf(stage).filter((s) => s.kind === kind).length;
      expect(count('word-search'), `stage ${stage}`).toBe(2);
      // Reviews 1-3 give one of the two spelling rounds to case-pair.
      const casePair = [4, 7, 10].includes(stage);
      expect(scriptOf(stage).filter((s) => s.skillId === 'en-lwb-spell')).toHaveLength(
        casePair ? 1 : 2,
      );
      expect(count('case-pair'), `stage ${stage}`).toBe(casePair ? 1 : 0);
      expect(count('letter-pick')).toBe(1);
      expect(count('true-false')).toBe(2);
      expect(count('read-and-answer')).toBe(1);
      expect(scriptOf(stage).filter((s) => s.skillId === 'en-lwb-sentence-match')).toHaveLength(1);
    }
    expect(scriptOf(7).some((s) => s.kind === 'number-pictures')).toBe(true);
    expect(scriptOf(4).some((s) => s.pictureFill)).toBe(true);
  });

  it('the two Starters stages use only existing kinds: true-false, spelling, fills, reading', () => {
    const kinds = (stage: number) => new Set(scriptOf(stage).map((s) => s.kind));
    expect([...kinds(20)].sort()).toEqual(['order-words', 'true-false']);
    expect(scriptOf(20).filter((s) => s.kind === 'true-false')).toHaveLength(5);
    // Reading & Writing part 1 is three single pictures, part 2 two rows of pictures.
    const layouts = scriptOf(20)
      .filter((s) => s.kind === 'true-false')
      .map((s) => s.trueFalseLayout);
    expect(layouts.filter((l) => l === 'single')).toHaveLength(3);
    expect(layouts.filter((l) => l === 'row')).toHaveLength(2);
    const unit = lookWbUnitForStage(20);
    for (const layout of ['single', 'row'] as const) {
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = generateItem('en-lwb-true-false', 'true-false', 1, unit, mulberry32(seed), {
          trueFalseLayout: layout,
        });
        if (item.kind !== 'true-false') throw new Error(item.kind);
        if (layout === 'single') expect(item.pictures, item.sentence).toHaveLength(1);
        else expect(item.pictures.length, item.sentence).toBeGreaterThan(1);
      }
    }
    expect([...kinds(21)].sort()).toEqual([
      'fill-pattern',
      'listen-pick-picture',
      'read-and-answer',
    ]);
    expect(scriptOf(21).filter((s) => s.pictureFill)).toHaveLength(3);
  });

  it('the owner opened all 21 stages', () => {
    expect(LOOK_WB_UNITS.filter((u) => u.ready).map((u) => u.stage)).toEqual(
      Array.from({ length: 21 }, (_, i) => i + 1),
    );
  });
});
