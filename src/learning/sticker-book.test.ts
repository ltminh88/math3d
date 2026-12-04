import { expect, it } from 'vitest';
import { isEnglishSkillPlannable } from '../english/engine/item-planner';
// Sticker book derivation (phase 12): a skill at box 4 is earned, a table at 13 of its 18
// mul+div facts; a fresh profile owns nothing; an old save's boxes derive the same stickers.
import { ENGLISH_SKILL_IDS } from '../english/english-skill-entries';
import type { EnglishSkillId } from '../english/english-types';
import { LOOK_SKILL_IDS } from '../english/look-skill-ids';
import { divFactsForTables, mulFactsForTables } from './curriculum-tables';
import type { FactKey } from './fact-key';
import type { FactStat } from './learning-types';
import { newFactStat } from './leitner-box';
import { SKILL_CATALOG, skillsOfFamily } from './skill-catalog';
import {
  createEarningTracker,
  deriveStickers,
  STICKER_EARN_BOX,
  STICKER_TABLES,
  TOPIC_SKILLS,
  topicProgress,
  visibleTopics,
} from './sticker-book';

const stat = (box: number): FactStat => ({ ...newFactStat(), attempts: 1, correct: 1, box });

function tableStats(table: number, atBox4: number): Record<FactKey, FactStat> {
  const facts = [...mulFactsForTables([table]), ...divFactsForTables([table])];
  const stats: Record<FactKey, FactStat> = {};
  for (const key of facts.slice(0, atBox4)) stats[key] = stat(4);
  return stats;
}

it('fresh stats: one sticker per playable catalog skill and table, none earned', () => {
  const stickers = deriveStickers({});
  // R204: every English skill is plannable now (3A filled the trace stage map,
  // 3B filled the new-kind stage map), so the book holds the playable catalog
  // only (the count follows isEnglishSkillPlannable, so a future phase that
  // adds a skill unhides it by scheduling it, without touching this test).
  const playable = SKILL_CATALOG.filter(
    (s) => s.family !== 'english' || isEnglishSkillPlannable(s.id as EnglishSkillId),
  ).length;
  expect(stickers).toHaveLength(playable + STICKER_TABLES.length);
  expect(stickers.filter((s) => s.earned)).toHaveLength(0);
  expect(topicProgress(stickers, 'tables')).toEqual({ earned: 0, total: STICKER_TABLES.length });
  expect(topicProgress(stickers, 'remainder')).toEqual({ earned: 0, total: 2 });
  expect(topicProgress(stickers, 'unknown-pattern')).toEqual({ earned: 0, total: 7 });
  // Math plan Phase 9 adds times-more-vs-times and expr-choose-sign.
  expect(topicProgress(stickers, 'expression-logic')).toEqual({ earned: 0, total: 15 });
  expect(topicProgress(stickers, 'geometry')).toEqual({ earned: 0, total: 12 });
  expect(topicProgress(stickers, 'measurement')).toEqual({ earned: 0, total: 24 });
  // New-family page totals are derived from the catalog, so the next family phase
  // does not have to edit this test (Brian's suggestion, phase 13 onward).
  expect(topicProgress(stickers, 'number')).toEqual({
    earned: 0,
    total: skillsOfFamily('number').length,
  });
  expect(topicProgress(stickers, 'fraction')).toEqual({
    earned: 0,
    total: skillsOfFamily('fraction').length,
  });
  expect(topicProgress(stickers, 'time')).toEqual({
    earned: 0,
    total: skillsOfFamily('time').length,
  });
  expect(topicProgress(stickers, 'money')).toEqual({
    earned: 0,
    total: skillsOfFamily('money').length,
  });
  expect(topicProgress(stickers, 'data')).toEqual({
    earned: 0,
    total: skillsOfFamily('data').length,
  });
});

it('every playable catalog skill has exactly one sticker; the five 3B new-kind skills have stickers now', () => {
  const stickers = deriveStickers({});
  const skillStickers = stickers.filter((s) => s.id.startsWith('sk:'));
  const playable = SKILL_CATALOG.filter(
    (s) => s.family !== 'english' || isEnglishSkillPlannable(s.id as EnglishSkillId),
  );
  expect(skillStickers).toHaveLength(playable.length);
  const ids = new Set(skillStickers.map((s) => s.id.slice(3)));
  expect([...ids].sort()).toEqual(playable.map((s) => s.id).sort());
  // R204: the five 3B new-kind skills are playable since the 3B stage map
  // filled (R238), so they have stickers like any playable skill. The three
  // 3A trace skills have had stickers since the 3A stage map filled.
  for (const id of [
    'en-initial-sound-match',
    'en-listen-sentence',
    'en-look-initial-sound-match',
    'en-look-listen-sentence',
    'en-look-read-answer',
  ]) {
    expect(ids.has(id)).toBe(true);
  }
  const tables = stickers.filter((s) => s.topic === 'tables').map((s) => s.id);
  expect(tables).toEqual(STICKER_TABLES.map((t) => `table:${t}`));
});

it('R204: a box-4 stat for a skill with no sticker earns nothing (stale stats stay hidden)', () => {
  // All 98 English skills are playable since 3B filled the stage map, so no
  // real skill id can play the unplayable role anymore. The stale-stats case
  // is exercised with retired ids (not in the catalog): deriveStickers only
  // visits catalog skills, so their stats create no sticker — the same path
  // the unplayable skills used to take.
  const stickers = deriveStickers({
    'sk:en-retired-skill': stat(4),
    'sk:en-look-retired-skill': stat(4),
  });
  expect(stickers.find((s) => s.id === 'sk:en-retired-skill')).toBeUndefined();
  expect(stickers.find((s) => s.id === 'sk:en-look-retired-skill')).toBeUndefined();
  expect(topicProgress(stickers, 'english')).toEqual({
    earned: 0,
    total: ENGLISH_SKILL_IDS.filter(isEnglishSkillPlannable).length,
  });
  expect(topicProgress(stickers, 'english-look')).toEqual({
    earned: 0,
    total: LOOK_SKILL_IDS.filter(isEnglishSkillPlannable).length,
  });
});

it('a skill at box 4 is earned, at box 3 it is not, at box 5 it stays earned', () => {
  const at4 = deriveStickers({ 'sk:geo-midpoint': stat(4) });
  expect(at4.find((s) => s.id === 'sk:geo-midpoint')).toMatchObject({
    earned: true,
    box: 4,
    topic: 'geometry',
  });
  expect(deriveStickers({ 'sk:geo-midpoint': stat(3) })).toContainEqual(
    expect.objectContaining({ id: 'sk:geo-midpoint', earned: false, box: 3 }),
  );
  expect(deriveStickers({ 'sk:geo-midpoint': stat(5) })).toContainEqual(
    expect.objectContaining({ id: 'sk:geo-midpoint', earned: true, box: 5 }),
  );
});

it('a Look skill at box 4 is earned on the Look 1 page, at box 3 it is not', () => {
  const at4 = deriveStickers({ 'sk:en-look-u1-words': stat(4) });
  expect(at4.find((s) => s.id === 'sk:en-look-u1-words')).toMatchObject({
    earned: true,
    box: 4,
    topic: 'english-look',
  });
  expect(deriveStickers({ 'sk:en-look-u1-words': stat(3) })).toContainEqual(
    expect.objectContaining({ id: 'sk:en-look-u1-words', earned: false, box: 3 }),
  );
  expect(topicProgress(deriveStickers({}), 'english-look')).toEqual({
    earned: 0,
    total: LOOK_SKILL_IDS.filter(isEnglishSkillPlannable).length,
  });
  expect(topicProgress(deriveStickers({}), 'english')).toEqual({
    earned: 0,
    total: ENGLISH_SKILL_IDS.filter(isEnglishSkillPlannable).length,
  });
});

it('a table needs 13 of 18 facts at box 4 (70%): 13 earns, 12 does not', () => {
  const earned = deriveStickers(tableStats(3, 13));
  expect(earned.find((s) => s.id === 'table:3')).toMatchObject({
    earned: true,
    box: 13,
    topic: 'tables',
  });
  expect(deriveStickers(tableStats(3, 12)).find((s) => s.id === 'table:3')).toMatchObject({
    earned: false,
    box: 12,
  });
  expect(STICKER_EARN_BOX).toBe(4);
});

it('an old save derives the same stickers from its boxes alone (pure, no storage)', () => {
  // Stats shaped like an imported M3D3 save: boxes only, no sticker field anywhere.
  const oldSave: Record<FactKey, FactStat> = {
    ...tableStats(7, 13),
    'sk:meas-ml': stat(4),
    'sk:geo-right-angle': stat(3),
  };
  const first = deriveStickers(oldSave);
  expect(first.find((s) => s.id === 'table:7')?.earned).toBe(true);
  expect(first.find((s) => s.id === 'sk:meas-ml')?.earned).toBe(true);
  expect(first.find((s) => s.id === 'sk:geo-right-angle')?.earned).toBe(false);
  expect(deriveStickers(oldSave)).toEqual(first);
});

it('earning tracker: baseline never announces, a new sticker announces exactly once', () => {
  const tracker = createEarningTracker();
  tracker.noteBaseline({ ...tableStats(3, 13), 'sk:geo-midpoint': stat(4) });
  // A sticker earned before the session started (old save) never announces.
  expect(tracker.check({ ...tableStats(3, 13), 'sk:geo-midpoint': stat(4) })).toEqual([]);
  // One clean answer moves a skill to box 4: announced once, then never again.
  const after = { ...tableStats(3, 13), 'sk:geo-midpoint': stat(4), 'sk:meas-ml': stat(4) };
  const fresh = tracker.check(after);
  expect(fresh.map((s) => s.id)).toEqual(['sk:meas-ml']);
  expect(tracker.check(after)).toEqual([]);
  // A first check without a baseline treats the current state as the baseline.
  const late = createEarningTracker();
  expect(late.check({ 'sk:meas-ml': stat(4) })).toEqual([]);
  expect(late.check({ 'sk:meas-ml': stat(4), 'sk:geo-midpoint': stat(4) })).toHaveLength(1);
});

it('topic skills are all catalog ids (the grouping follows the catalog)', () => {
  const catalog = new Set(SKILL_CATALOG.map((s) => s.id));
  for (const ids of Object.values(TOPIC_SKILLS)) {
    for (const id of ids) expect(catalog.has(id), id).toBe(true);
  }
});

it('empty family topics stay hidden until their skills exist', () => {
  const stickers = deriveStickers({});
  expect(visibleTopics(stickers)).toEqual([
    'tables',
    'remainder',
    'unknown-pattern',
    'expression-logic',
    'geometry',
    'measurement',
    'number',
    'arithmetic',
    'fraction',
    'time',
    'money',
    'data',
    // English landed in Phase 0: 52 stickers, none earned yet (the island opens in 1A/1B).
    'english',
    // Look 1 landed in two-modes Phase 4: 46 stickers on their own page.
    'english-look',
  ]);
  // Arithmetic landed in phase 09: twelve stickers, none earned yet.
  expect(topicProgress(stickers, 'arithmetic')).toEqual({
    earned: 0,
    total: skillsOfFamily('arithmetic').length,
  });
  // The English page holds only the 52 playable CEC skills (3B: the two
  // new-kind skills are plannable now that the stage map filled); the Look
  // page holds the 46 (3B: the last 3 new-kind skills are plannable now).
  expect(topicProgress(stickers, 'english')).toEqual({
    earned: 0,
    total: ENGLISH_SKILL_IDS.filter(isEnglishSkillPlannable).length,
  });
  expect(topicProgress(stickers, 'english-look')).toEqual({
    earned: 0,
    total: LOOK_SKILL_IDS.filter(isEnglishSkillPlannable).length,
  });
});
