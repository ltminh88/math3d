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
    for (const text of asked()) expect(text).toMatch(/^Tuần (này|trước), cột .+ có số nào\?$/);
    setLanguage('en');
    for (const text of asked())
      expect(text).toMatch(/^In the "(This|Last) week" row, what number is in the .+ column\?$/);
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
});
