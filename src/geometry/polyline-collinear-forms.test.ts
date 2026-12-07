import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import type { GeoItem } from './geo-scene-types';
import { geometryItemForSkill, POINT_PATH_SKILLS } from './geometry-item-for-skill';
import { renderGeometryPrompt } from './geometry-strings';
import { promptsOf, UNRENDERED } from './geometry-test-prompts';

afterEach(() => setLanguage('vi'));

const KEYS_BY_TIER: Record<string, Record<SkillTier, readonly string[]>> = {
  'geo-polyline-length': {
    1: ['polyText2', 'polyText3', 'polyText4'],
    2: ['polyText2', 'polyText3', 'polyText4', 'polyScene', 'polyEqual'],
    3: [
      'polyText2',
      'polyText3',
      'polyText4',
      'polyScene',
      'polyEqual',
      'polyMixed',
      'polyCompare',
    ],
  },
  // M3 (T28): the fence-post story doubles each legacy form.
  'geo-collinear': {
    1: ['colPickLook', 'colFencePick'],
    2: ['colPickLook', 'colCheckLook', 'colFencePick', 'colFenceCheck'],
    3: [
      'colPickLook',
      'colCheckLook',
      'colCountLook',
      'colFencePick',
      'colFenceCheck',
      'colFenceCount',
    ],
  },
};

describe('polyline + collinear forms (Math Phase 10, M5)', () => {
  it('tiers gate the forms; every form is drawn and fingerprints distinctly', {
    timeout: 30_000,
  }, () => {
    for (const id of POINT_PATH_SKILLS) {
      const firstByKey = new Map<string, GeoItem>();
      const prints = new Map<string, Set<number>>();
      for (const tier of [1, 2, 3] as SkillTier[]) {
        const keys = new Set<string>();
        for (let seed = 0; seed < 1000; seed++) {
          const item = geometryItemForSkill(id, mulberry32(seed), tier);
          const k = item.story.key;
          keys.add(k);
          if (!firstByKey.has(k)) firstByKey.set(k, item);
          prints.set(k, (prints.get(k) ?? new Set()).add(itemFingerprint(item)));
        }
        expect([...keys].sort(), `${id} t${tier}`).toEqual(
          [...(KEYS_BY_TIER[id]?.[tier] ?? [])].sort(),
        );
      }
      const firsts = [...firstByKey.values()].map(itemFingerprint);
      expect(new Set(firsts).size).toBe(firsts.length);
      for (const [k, set] of prints) expect(set.size, k).toBeGreaterThan(1);
    }
  });

  it('every prompt renders fully in vi and en', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const id of POINT_PATH_SKILLS)
        for (const tier of [1, 2, 3] as SkillTier[])
          for (let seed = 0; seed < 60; seed++)
            for (const p of promptsOf(geometryItemForSkill(id, mulberry32(seed), tier))) {
              const text = renderGeometryPrompt(p);
              expect(text, `${lang} ${p.key}`).not.toMatch(UNRENDERED);
            }
    }
  });

  it('renders the Vietnamese wording', () => {
    const r = (key: string, params?: Record<string, string | number>) =>
      renderGeometryPrompt(params ? { key, params } : { key });
    expect(r('polyText3', { name: 'ABCD', s1: 'AB', s2: 'BC', s3: 'CD', a: 6, b: 6, c: 5 })).toBe(
      'Đường gấp khúc ABCD gồm ba đoạn thẳng: AB dài 6 cm, BC dài 6 cm, CD dài 5 cm.',
    );
    expect(r('askPolyLen', { name: 'ABCD' })).toBe(
      'Độ dài đường gấp khúc ABCD là bao nhiêu xăng-ti-mét?',
    );
    expect(r('stmtCol', { a: 'A', b: 'D', c: 'E' })).toBe('Ba điểm A, D, E thẳng hàng.');
    expect(r('polyMixed', { name: 'ABCD' })).toBe(
      'Độ dài các đoạn ghi trên hình: có đoạn tính bằng xăng-ti-mét, có đoạn tính bằng mi-li-mét.',
    );
    expect(r('pathName', { s: 'ABCD' })).toBe('Đường gấp khúc ABCD');
    expect(r('polySame')).toBe('Hai đường dài bằng nhau');
  });
});
