import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { generateItem } from '../../engine/item-generators';
import { kindsForSkill } from '../../engine/item-planner';
import { ENGLISH_BOOKS, englishBookHasWords } from '../../english-books';
import { LOOK_STARTER_WORDS } from '../look/look-word-bank-starter';
import { LOOK_WB_UNITS } from './look-wb-units';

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

  it('the book names the LOOK skills, so no en-lwb id ships before its content', () => {
    expect(ENGLISH_BOOKS['look-wb'].skillIds).toBe(ENGLISH_BOOKS.look.skillIds);
    expect(ENGLISH_BOOKS['look-wb'].skillIds.some((id) => id.startsWith('en-lwb-'))).toBe(false);
    expect(ENGLISH_BOOKS['look-wb'].packKey).toBe('look-wb');
    expect(ENGLISH_BOOKS['look-wb'].spelling).toBe('en-US');
  });
});
