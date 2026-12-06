// Blocking realism test for the M5 fraction story (teacher shares school things equally):
// 3 tiers × 2000 seeds. Only things a teacher hands out, whole things only (n | count),
// each child gets a believable amount (this test's own caps, not the generator's), the
// set is at most 45, nobody's share is 0 and no story says "còn lại 0".
import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { fractionItemForSkill } from './fraction-item-for-skill';
import { renderFractionPrompt } from './fraction-strings';
import { promptsOf } from './fraction-test-prompts';

const SEEDS = 2000;
const TIERS: SkillTier[] = [1, 2, 3];

/** Most of one thing a single child may get from the teacher. */
const PER_CHILD_CAP: Record<string, number> = {
  'i:candy': 10,
  'i:pencil': 5,
  'i:notebook': 10,
  'i:label': 10,
  'i:crayon': 10,
};

describe('M5 fraction story realism (shareEqualStory)', () => {
  for (const tier of TIERS)
    it(`fraction-of-set-number tier ${tier}: ${SEEDS} seeds`, { timeout: 20000 }, () => {
      setLanguage('vi');
      let stories = 0;
      for (let seed = 0; seed < SEEDS; seed++) {
        const item = fractionItemForSkill('fraction-of-set-number', mulberry32(seed), tier);
        for (const p of promptsOf(item))
          expect(renderFractionPrompt(p), p.key).not.toMatch(/còn lại 0/);
        if (item.story.key !== 'shareEqualStory') continue;
        stories++;
        const p = item.story.params ?? {};
        const text = renderFractionPrompt(item.story);
        const count = Number(p.count);
        const n = Number(p.n);
        const cap = PER_CHILD_CAP[String(p.item)];
        expect(cap, `${text} (${String(p.item)})`).toBeDefined();
        expect(n >= 2 && n <= 9, text).toBe(true);
        expect(count % n, text).toBe(0);
        expect(count, text).toBeLessThanOrEqual(45);
        expect(count / n, text).toBeGreaterThanOrEqual(2);
        expect(count / n, text).toBeLessThanOrEqual(cap ?? 0);
        expect(text.startsWith('Cô giáo'), text).toBe(true);
      }
      expect(stories, `tier ${tier} share stories`).toBeGreaterThanOrEqual(300);
    });
});
