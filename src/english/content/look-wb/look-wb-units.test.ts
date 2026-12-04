import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { generateItem } from '../../engine/item-generators';
import { kindsForSkill } from '../../engine/item-planner';
import { ENGLISH_BOOKS, englishBookHasWords } from '../../english-books';
import type { EnglishUnit } from '../../english-types';
import { LOOK_STARTER_WORDS } from '../look/look-word-bank-starter';
import { LOOK_WB_UNITS, lookWbUnitForStage } from './look-wb-units';

describe('look-wb placeholder units', () => {
  it('a scripted unit has one slot per round, each a kind its skill can make', () => {
    const scripted = LOOK_WB_UNITS.filter((u) => u.script);
    expect(scripted.map((u) => u.stage)).toEqual([1]);
    for (const unit of scripted) {
      expect(unit.script).toHaveLength(unit.rounds ?? 8);
      for (const slot of unit.script ?? []) {
        expect(kindsForSkill(slot.skillId)).toContain(slot.kind);
        expect(unit.skillIds).toContain(slot.skillId);
      }
    }
  });

  it('stage 1 plays every slot from the LOOK Starter words only', () => {
    const [starter] = LOOK_WB_UNITS;
    if (!starter?.script) throw new Error('stage 1 needs a script');
    expect(starter.words).toBe(LOOK_STARTER_WORDS);
    const rng = mulberry32(7);
    for (const slot of starter.script) {
      expect(generateItem(slot.skillId, slot.kind, 1, starter, rng).kind).toBe(slot.kind);
    }
  });

  it('stages 2–21 have no words yet: the book has words only through stage 1', () => {
    for (const unit of LOOK_WB_UNITS.slice(1)) {
      expect(unit.words, unit.title).toEqual([]);
      expect(unit.script, unit.title).toBeUndefined();
    }
    expect(englishBookHasWords(ENGLISH_BOOKS['look-wb'])).toBe(true);
  });

  it('the book names the LOOK skills plus only the en-lwb ids that have a generator', () => {
    const wbIds = ENGLISH_BOOKS['look-wb'].skillIds;
    expect(wbIds.slice(0, ENGLISH_BOOKS.look.skillIds.length)).toEqual(ENGLISH_BOOKS.look.skillIds);
    const own = wbIds.filter((id) => id.startsWith('en-lwb-'));
    expect(own).toEqual([
      'en-lwb-true-false',
      'en-lwb-picture-order',
      'en-lwb-spell',
      'en-lwb-sentence-match',
      'en-lwb-word-search',
      'en-lwb-sentence-builder',
    ]);
    expect(wbIds).toHaveLength(ENGLISH_BOOKS.look.skillIds.length + own.length);
    const rng = mulberry32(3);
    for (const id of own) {
      for (const kind of kindsForSkill(id)) {
        const lastStage = LOOK_WB_UNITS[LOOK_WB_UNITS.length - 1] as EnglishUnit;
        const stage = kind === 'word-search' ? lookWbUnitForStage(19) : lastStage;
        expect(generateItem(id, kind, 1, stage, rng).kind).toBe(kind);
      }
    }
    expect(ENGLISH_BOOKS['look-wb'].packKey).toBe('look-wb');
    expect(ENGLISH_BOOKS['look-wb'].spelling).toBe('en-US');
  });
});
