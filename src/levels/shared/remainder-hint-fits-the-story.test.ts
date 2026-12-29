// Remainder stories pack things into boxes, share them into groups or cut a rope into pieces.
// The last hint named full boxes to a child cutting a rope, and only the box story went on to
// show the division of the first step.
import { describe, expect, it } from 'vitest';
import { getLanguage, setLanguage } from '../../i18n/i18n';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemForSkill } from '../../practice/item-for-skill';
import type { PracticeItem } from '../../practice/practice-scene';
import { reasoningHint } from './reasoning-round-hints';

const STORIES = ['divRemFloor', 'divRemFloorGroups', 'divRemFloorRope'] as const;

/** One question per story, drawn the way the game draws them. */
function oneOfEach(tier: 1 | 3): Map<string, PracticeItem> {
  const found = new Map<string, PracticeItem>();
  for (let seed = 1; seed <= 200 && found.size < STORIES.length; seed++) {
    const item = itemForSkill('div-rem-floor', mulberry32(seed), tier);
    if (!found.has(item.story.key)) found.set(item.story.key, item);
  }
  expect([...found.keys()].sort()).toEqual([...STORIES].sort());
  return found;
}

describe('hints of the remainder stories', () => {
  for (const [lang, box, remainder] of [
    ['vi', /hộp/i, 'dư'],
    ['en', /box/i, 'remainder'],
  ] as const)
    it(`name no box without boxes and show the first division in every story (${lang})`, () => {
      const before = getLanguage();
      setLanguage(lang);
      try {
        for (const tier of [1, 3] as const)
          for (const [story, item] of oneOfEach(tier)) {
            const last = reasoningHint(item, 3, 0);
            if (story !== 'divRemFloor') expect(last, story).not.toMatch(box);
            const { total, per } = item.story.params as { total: number; per: number };
            expect(last, story).toContain(
              `${total} ${lang === 'en' ? '÷' : ':'} ${per} = ? (${remainder} ?)`,
            );
          }
      } finally {
        setLanguage(before);
      }
    });
});
