// Fourteen simulated days of daily practice for the grade-1 child who plays maths,
// Vietnamese and English: every day fifteen questions, at most five Vietnamese and seven
// maths, at least three English, and no question drawn again the day after it stood —
// the draw avoids the previous run's fingerprints, as the practice run records them.
import { describe, expect, it } from 'vitest';
import type { EnglishSkillId } from '../english/english-types';
import { GRADE1_ENTRIES } from '../grade1/grade1-skill-entries';
import { contentAccessFor } from '../learning/content-access';
import { dayNumber } from '../learning/daily-intervals';
import {
  DAILY_GRADE1_MATHS_MAX,
  DAILY_LENGTH,
  DAILY_VIET1_MAX,
  dailySeed,
  planDailySet,
} from '../learning/daily-planner';
import { DAILY_KEYS, statAt } from '../learning/daily-sets-before-grade1-maths-fixture';
import type { FactKey } from '../learning/fact-key';
import type { FactStat } from '../learning/learning-types';
import { mulberry32 } from '../learning/seeded-rng';
import { skillTierOf } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import { drawRunItem } from '../practice/run-item-draw';
import { drawDailyEnglishItem } from './english/english-daily-item-draw';

const VIET: readonly FactKey[] = [1, 2, 3, 4].map((stage) => `sk:viet1-stage${stage}`);
const MATHS: readonly FactKey[] = GRADE1_ENTRIES.slice(0, 14).map(({ id }) => `sk:${id}`);
const ENGLISH = DAILY_KEYS.filter((key) => /^sk:en-(?!look)/.test(key) && !key.includes('trace'));
const isViet = (key: FactKey): boolean => key.startsWith('sk:viet1-');
const isMaths = (key: FactKey): boolean => key.startsWith('sk:g1-');
const isEnglish = (key: FactKey): boolean => key.startsWith('sk:en-');
const dayMs = (offset: number): number => new Date(2026, 0, 1 + offset).getTime();

describe('fourteen days of daily practice with Vietnamese', () => {
  it('caps hold every day, English fills the rest, no question repeats next day', () => {
    const all = [...VIET, ...MATHS, ...ENGLISH];
    const stats: Record<FactKey, FactStat> = Object.fromEntries(
      all.map((key, i) => [
        key,
        { ...statAt(i), box: (i % 3) + 1, lastSeenAt: dayMs(-30 + (i % 25)), seen: [] },
      ]),
    );
    let yesterday: number[] = [];
    for (let day = 0; day < 14; day++) {
      const today = dayNumber(dayMs(day));
      const seed = dailySeed(today, 'p1');
      const set = planDailySet({
        stats,
        today,
        seed,
        islandUnlocked: true,
        lookUnlocked: false,
        access: contentAccessFor('grade1'),
        grade1Maths: true,
        viet1: true,
      });
      expect(set, `day ${day}`).toHaveLength(DAILY_LENGTH);
      expect(set.filter(isViet).length, `day ${day} viet`).toBeLessThanOrEqual(DAILY_VIET1_MAX);
      expect(set.filter(isMaths).length, `day ${day} maths`).toBeLessThanOrEqual(
        DAILY_GRADE1_MATHS_MAX,
      );
      expect(set.filter(isEnglish).length, `day ${day} english`).toBeGreaterThanOrEqual(3);

      // The questions themselves, drawn as the practice run draws them: the previous
      // day's fingerprints are avoided, and each skill remembers what it showed.
      const rng = mulberry32(seed ^ 0x9e3779b9);
      const shown: number[] = [];
      for (const key of set) {
        const stat = stats[key] as FactStat;
        const id = key.slice(3);
        const fingerprint = isEnglish(key)
          ? drawDailyEnglishItem(
              id as EnglishSkillId,
              stat.box,
              rng,
              stat.seen ?? [],
              yesterday,
              shown,
            ).fingerprint
          : itemFingerprint(
              drawRunItem(
                id,
                rng,
                skillTierOf({ box: stat.box }),
                stat.seen ?? [],
                yesterday,
                shown,
              ),
            );
        expect(yesterday, `day ${day} ${key} repeats yesterday`).not.toContain(fingerprint);
        expect(shown, `day ${day} ${key} repeats today`).not.toContain(fingerprint);
        shown.push(fingerprint);
        stat.seen = [...(stat.seen ?? []), fingerprint];
      }
      yesterday = shown;

      // The child answers the whole set right: each skill climbs a box, seen today.
      for (const key of set) {
        const stat = stats[key] as FactStat;
        stats[key] = {
          ...stat,
          attempts: stat.attempts + 1,
          correct: stat.correct + 1,
          box: Math.min(5, stat.box + 1),
          lastSeenAt: dayMs(day),
        };
      }
    }
  });
});
