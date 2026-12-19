import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { generateItem } from '../../engine/item-generators';
import { kindsForSkill } from '../../engine/item-planner';
import { ENGLISH_BOOKS, englishBookHasWords } from '../../english-books';
import type { EnglishUnit } from '../../english-types';
import { LOOK_STARTER_WORDS } from '../look/look-word-bank-starter';
import { lookWbKnownWords } from './look-wb-known-words';
import { LOOK_WB_UNITS, lookWbUnitForStage } from './look-wb-units';

describe('look-wb units', () => {
  it('a scripted unit has one slot per round, each a kind its skill can make', () => {
    const scripted = LOOK_WB_UNITS.filter((u) => u.script);
    expect(scripted.map((u) => u.stage)).toEqual(LOOK_WB_UNITS.map((u) => u.stage));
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
    expect(starter.words).toEqual(LOOK_STARTER_WORDS);
    const rng = mulberry32(7);
    for (const slot of starter.script) {
      expect(generateItem(slot.skillId, slot.kind, 1, starter, rng).kind).toBe(slot.kind);
    }
  });

  it('each stage carries every word taught by then, and only those', () => {
    for (const unit of LOOK_WB_UNITS) {
      const names = unit.words.map((w) => w.word);
      expect(new Set(names).size, unit.title).toBe(names.length);
      expect(new Set(names), unit.title).toEqual(lookWbKnownWords(unit.stage));
    }
    expect(lookWbUnitForStage(2).words.length).toBeGreaterThan(LOOK_STARTER_WORDS.length);
    expect(englishBookHasWords(ENGLISH_BOOKS['look-wb'])).toBe(true);
  });

  it('the book names the LOOK skills plus the en-lwb ids; every one but value-check has a generator', () => {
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
      'en-lwb-place-sticker',
      'en-lwb-color-by-text',
      'en-lwb-case-pair',
      'en-lwb-value-check',
    ]);
    expect(wbIds).toHaveLength(ENGLISH_BOOKS.look.skillIds.length + own.length);
    const rng = mulberry32(3);
    for (const id of own.filter((id) => id !== 'en-lwb-value-check')) {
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
