// A table with a row for last week and one for this week: the English question has to read as a
// sentence, and children join an activity from week to week (they do not like it only this week).
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { dataItemForSkill } from './data-item-for-skill';
import { renderDataPrompt } from './data-strings';
import { tableOf } from './data-test-oracles';
import { groupOfHeaders } from './data-topics';

const items = (tier: SkillTier) =>
  Array.from({ length: 200 }, (_, seed) =>
    dataItemForSkill('table-read', mulberry32(seed + 1), tier),
  );

afterEach(() => setLanguage('vi'));

describe('reading a table with two weeks', () => {
  it('asks in whole sentences in both languages', () => {
    const asked = (): string[] =>
      items(3).map((item) => renderDataPrompt(item.steps[0]?.prompt ?? { key: '' }));
    for (const text of asked())
      expect(text).toMatch(/^Hàng “Tuần (này|trước)”, cột “.+” có số nào\?$/);
    setLanguage('en');
    for (const text of asked())
      expect(text).toMatch(/^In the “(This|Last) week” row, what number is in the “.+” column\?$/);
  });

  it('the activities of two weeks are joined; one row of them is what children like', () => {
    const stories = (tier: SkillTier): Set<string> =>
      new Set(
        items(tier)
          .filter((item) => groupOfHeaders(tableOf(item).headers) === 'likes')
          .map((item) => item.story.key),
      );
    expect([...stories(3)]).toEqual(['tableStoryJoin']);
    expect([...stories(1)]).toEqual(['tableStoryLikes']);
  });

  it('the savings of two weeks are told as two weeks, one row of them as one week', () => {
    const told = new Map<number, Set<string>>();
    for (const skillId of ['table-read', 'table-sums'] as const)
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 1; seed <= 200; seed++) {
          const item = dataItemForSkill(skillId, mulberry32(seed), tier);
          const table = tableOf(item);
          if (groupOfHeaders(table.headers) !== 'savings') continue;
          const rows = table.rows.length;
          told.set(rows, (told.get(rows) ?? new Set()).add(renderDataPrompt(item.story)));
        }
    expect([...(told.get(1) ?? [])]).toEqual([
      'Bảng ghi số tiền các bạn tiết kiệm được trong tuần (đơn vị: nghìn đồng).',
    ]);
    expect([...(told.get(2) ?? [])]).toEqual([
      'Bảng ghi số tiền các bạn tiết kiệm được trong hai tuần (đơn vị: nghìn đồng).',
    ]);
    setLanguage('en');
    expect(renderDataPrompt({ key: 'tableStorySavingsWeeks' })).toBe(
      'The table shows how much money each friend saved in two weeks (unit: thousand dong).',
    );
  });
});
