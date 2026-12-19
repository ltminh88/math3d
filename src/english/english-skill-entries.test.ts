import { describe, expect, it } from 'vitest';
import { skillKey } from '../learning/fact-key';
import { isWorkbookOnlyKey } from '../learning/workbook-only-keys';
import { isEnglishSkillPlannable } from './engine/item-planner';
import { ENGLISH_ENTRIES, ENGLISH_SKILL_IDS } from './english-skill-entries';
import { LOOK_SKILL_IDS, LOOK_WB_OWN_SKILL_IDS } from './look-skill-ids';

describe('english skill entries', () => {
  it('has exactly the 52 en-* ids: 21 block skills + alphabet order + 19 topics + 7 patterns + 4 new-kind skills', () => {
    expect(ENGLISH_SKILL_IDS).toHaveLength(52);
    expect(new Set(ENGLISH_SKILL_IDS).size).toBe(52);
    for (const id of ENGLISH_SKILL_IDS) expect(id.startsWith('en-')).toBe(true);
    expect(ENGLISH_SKILL_IDS.filter((id) => id.startsWith('en-letters-'))).toHaveLength(7);
    expect(ENGLISH_SKILL_IDS.filter((id) => id.startsWith('en-sounds-'))).toHaveLength(7);
    expect(ENGLISH_SKILL_IDS.filter((id) => id.startsWith('en-words-'))).toHaveLength(7);
    expect(ENGLISH_SKILL_IDS).toContain('en-alphabet-order');
    expect(ENGLISH_SKILL_IDS.filter((id) => id.startsWith('en-topic-'))).toHaveLength(19);
    expect(ENGLISH_SKILL_IDS.filter((id) => id.startsWith('en-pattern-'))).toHaveLength(7);
    expect(ENGLISH_SKILL_IDS.slice(-4)).toEqual([
      'en-trace-lower',
      'en-trace-upper',
      'en-initial-sound-match',
      'en-listen-sentence',
    ]);
  });

  it('entries are family english with no SGK lesson: 52 CEC + 46 Look + 10 workbook', () => {
    const own = [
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
    ];
    expect(ENGLISH_ENTRIES).toHaveLength(108);
    expect(ENGLISH_ENTRIES.map((e) => e.id)).toEqual([
      ...ENGLISH_SKILL_IDS,
      ...LOOK_SKILL_IDS,
      ...own,
    ]);
    expect(LOOK_WB_OWN_SKILL_IDS).toEqual(own);
    for (const e of ENGLISH_ENTRIES) {
      expect(e.family).toBe('english');
      expect(e.lessons).toEqual([]);
      expect(e.lesson).toBe('');
    }
  });

  it('no workbook skill is plannable by Leitner, daily practice or the sticker book', () => {
    for (const id of LOOK_WB_OWN_SKILL_IDS) {
      expect(isEnglishSkillPlannable(id), id).toBe(false);
      expect(isWorkbookOnlyKey(skillKey(id)), id).toBe(true);
    }
  });
});
