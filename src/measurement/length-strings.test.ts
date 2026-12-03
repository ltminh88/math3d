// Length strings (boost, Phase 1B): every prompt of every length item renders
// fully in vi and en — no leftover {param}, no raw namespaced key, no
// untranslated noun.
import { afterEach, describe, expect, it } from 'vitest';
import { promptsOf, UNRENDERED } from '../geometry/geometry-test-prompts';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { LENGTH_SKILLS, lengthItemForSkill } from './length-item-for-skill';
import { renderMeasurementPrompt } from './measurement-strings';

afterEach(() => setLanguage('vi'));

describe('length strings', () => {
  it('every prompt of every item renders fully in vi and en', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const id of LENGTH_SKILLS)
        for (const tier of [1, 2, 3] as SkillTier[])
          for (let seed = 0; seed < 40; seed++)
            for (const p of promptsOf(lengthItemForSkill(id, mulberry32(seed), tier))) {
              const text = renderMeasurementPrompt(p);
              expect(text, `${lang} ${p.key}`).not.toMatch(UNRENDERED);
              expect(text.length).toBeGreaterThan(0);
            }
    }
  });

  // R301: every story sentence starts with a capital letter (the R297 4b
  // bug was a lowercase start: "tấm vải dài 6 dm.").
  it('every story starts with a capital letter in vi and en', () => {
    const stories = [
      { key: 'lenAddStory', params: { item: 'sợi dây', a: 3, ua: 'm', b: 2, ub: 'm' } },
      { key: 'lenSubStory', params: { item: 'sợi dây', a: 3, ua: 'm', b: 2, ub: 'm' } },
      { key: 'lenAddMixedStory', params: { item: 'sợi dây', a: '1 m 3 cm', b: '2 m 1 cm' } },
      { key: 'lenSubMixedStory', params: { item: 'sợi dây', a: '1 m 3 cm', b: '2 m 1 cm' } },
      { key: 'lenUnitExprMm', params: { a: 10, b: 20, c: 5 } },
      { key: 'lenUnitExprCm', params: { a: 10, b: 10 } },
    ] as const;
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const s of stories) {
        const text = renderMeasurementPrompt({ key: s.key, params: s.params });
        // R302: /[A-ZÀ-Ỹ]/ also matches lowercase like "đ" and "ấ" — a
        // capital is a letter that equals its own uppercase form.
        const first = text[0] as string;
        expect(first, `${lang} ${s.key}: ${text}`).toMatch(/\p{L}/u);
        expect(first, `${lang} ${s.key}: ${text}`).toBe(first.toLocaleUpperCase('vi'));
      }
    }
  });

  it('renders quantities and mixed values with their units', () => {
    expect(renderMeasurementPrompt({ key: 'lenQty', params: { n: 3, unit: 'm' } })).toBe('3 m');
    expect(
      renderMeasurementPrompt({
        key: 'lenMixed',
        params: { a: 1, ua: 'm', b: 5, ub: 'cm' },
      }),
    ).toBe('1 m 5 cm');
    expect(
      renderMeasurementPrompt({
        key: 'lenLadder',
        params: { chain: '1 m = 10 dm = ?' },
      }),
    ).toBe('Điền số còn thiếu: 1 m = 10 dm = ?');
  });
});
