import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import type { GeoItem } from './geo-scene-types';
import { geometryItemForSkill } from './geometry-item-for-skill';
import { renderGeometryPrompt } from './geometry-strings';
import { promptsOf, UNRENDERED } from './geometry-test-prompts';
import { sweepItem } from './geometry-test-sweep';
import { P11_GEO_ORACLES } from './solids-shape-parts-oracles';

afterEach(() => setLanguage('vi'));

const KEYS_BY_TIER: Record<string, Record<SkillTier, readonly string[]>> = {
  'geo-solid-identify': {
    1: ['solidName', 'roundSolids'],
    2: ['pickCubes', 'roundSolids'],
    3: ['pickCubes', 'roundSolids'],
  },
  'geo-shape-classify': {
    1: ['classify', 'vertexLook'],
    2: ['classify', 'vertexLook', 'sideLook'],
    3: ['classify', 'vertexLook', 'sideLook', 'rectOpposite'],
  },
  'geo-radius-diameter': {
    1: ['circleR'],
    2: ['circleD', 'circleInSquareS', 'circleInSquareR'],
    3: ['circleRow', 'circleInSquareS'],
  },
};
const SKILLS = Object.keys(KEYS_BY_TIER);
const TIERS = [1, 2, 3] as SkillTier[];
const draw = (id: string, seed: number, tier: SkillTier) =>
  geometryItemForSkill(id, mulberry32(seed), tier);

/** Rank (0 = smallest) of the right number among a choice step's numeric options. */
function rankOfAnswer(item: GeoItem, stepIndex: number): number {
  const step = item.steps[stepIndex];
  if (step?.kind !== 'choice') throw new Error('needs a choice');
  const values = step.options.map((o) => Number(o.label.params?.n)).sort((a, b) => a - b);
  return values.indexOf(Number(step.options.find((o) => o.correct)?.label.params?.n));
}

describe('Math Phase 11 geometry forms (M5)', () => {
  it('tiers gate the forms; every form is drawn and fingerprints distinctly', {
    timeout: 30_000,
  }, () => {
    for (const id of SKILLS) {
      const firstByKey = new Map<string, GeoItem>();
      const prints = new Map<string, Set<number>>();
      for (const tier of TIERS) {
        const keys = new Set<string>();
        for (let seed = 0; seed < 1000; seed++) {
          const item = draw(id, seed, tier);
          keys.add(item.story.key);
          if (!firstByKey.has(item.story.key)) firstByKey.set(item.story.key, item);
          const set = prints.get(item.story.key) ?? new Set();
          prints.set(item.story.key, set.add(itemFingerprint(item)));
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

  it('oracles hold over 2000 seeds per tier for every new form', { timeout: 60_000 }, () => {
    const seen = new Set<string>();
    for (const id of SKILLS)
      for (const tier of TIERS)
        for (let seed = 0; seed < 2000; seed++) {
          const item = draw(id, seed, tier);
          const oracle = P11_GEO_ORACLES[item.story.key];
          if (!oracle) continue;
          seen.add(item.story.key);
          sweepItem(item, id, tier, seed);
          oracle(item);
        }
    expect([...seen].sort()).toEqual(Object.keys(P11_GEO_ORACLES).sort());
  });

  it('the right number is not always at the same place among the options', () => {
    const ranks = new Map<string, number[]>();
    for (const [id, tier, key, step] of [
      ['geo-shape-classify', 3, 'rectOpposite', 1],
      ['geo-radius-diameter', 2, 'circleInSquareS', 0],
      ['geo-radius-diameter', 2, 'circleInSquareR', 0],
      ['geo-radius-diameter', 3, 'circleInSquareS', 1],
    ] as const)
      for (let seed = 0; seed < 2000; seed++) {
        const item = draw(id, seed, tier);
        if (item.story.key !== key) continue;
        const list = ranks.get(`${key} t${tier}`) ?? [];
        ranks.set(`${key} t${tier}`, [...list, rankOfAnswer(item, step)]);
      }
    for (const [key, list] of ranks) {
      const top = Math.max(...[0, 1, 2, 3].map((r) => list.filter((x) => x === r).length));
      expect(top / list.length, key).toBeLessThan(0.6);
      expect(new Set(list).size, `${key} places`).toBeGreaterThanOrEqual(3);
    }
  });

  it('rect-opposite never looks square and never gives away the only even total', () => {
    let oddPairs = 0;
    for (let seed = 0; seed < 3000; seed++) {
      const item = draw('geo-shape-classify', seed, 3);
      if (item.story.key !== 'rectOpposite') continue;
      const [a, b] = [Number(item.story.params?.a), Number(item.story.params?.b)];
      expect(Math.abs(a - b), `seed ${seed}`).toBeGreaterThanOrEqual(3);
      if (a % 2 === 0 || b % 2 === 0) continue;
      oddPairs++;
      const step = item.steps[1];
      if (step?.kind !== 'choice') throw new Error('needs a choice');
      const evens = step.options.filter((o) => Number(o.label.params?.n) % 2 === 0);
      expect(evens.length, `seed ${seed}`).toBeGreaterThan(1);
    }
    expect(oddPairs).toBeGreaterThan(50);
  });

  it('circle-in-square T3: the typed diameter is not always the largest option', () => {
    let total = 0;
    let trapIsMax = 0;
    for (let seed = 0; seed < 3000; seed++) {
      const item = draw('geo-radius-diameter', seed, 3);
      if (item.story.key !== 'circleInSquareS') continue;
      const step = item.steps[1];
      if (step?.kind !== 'choice') throw new Error('needs a choice');
      const values = step.options.map((o) => Number(o.label.params?.n));
      total++;
      if (Math.max(...values) === Number(item.story.params?.s)) trapIsMax++;
    }
    expect(trapIsMax / total).toBeLessThan(0.85);
    expect(trapIsMax / total).toBeGreaterThan(0.15);
  });

  it('every prompt renders fully in vi and en', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const id of SKILLS)
        for (const tier of TIERS)
          for (let seed = 0; seed < 60; seed++)
            for (const p of promptsOf(draw(id, seed, tier)))
              expect(renderGeometryPrompt(p), `${lang} ${p.key}`).not.toMatch(UNRENDERED);
    }
  });

  it('renders the Vietnamese wording', () => {
    const r = (key: string, params?: Record<string, string | number>) =>
      renderGeometryPrompt(params ? { key, params } : { key });
    expect(r('pickSolid_cylinder')).toBe('Khối nào là khối trụ?');
    expect(r('pickAllSolid_sphere')).toBe('Chọn tất cả các khối cầu rồi bấm Xong.');
    expect(r('askVertexOf', { shape: 'i:shape_rect' })).toBe(
      'Trong các điểm dưới đây, điểm nào là đỉnh của hình chữ nhật?',
    );
    expect(r('askSideOf', { shape: 'i:shape_triangle', name: 'MNP' })).toBe(
      'Đoạn thẳng nào là một cạnh của hình tam giác MNP?',
    );
    expect(r('rectOpposite', { a: 9, b: 5 })).toBe(
      'Tấm bìa hình chữ nhật ABCD có cạnh AB dài 9 cm, cạnh BC dài 5 cm.',
    );
    expect(r('askAntWalk')).toMatch(/Chú kiến đã bò được bao nhiêu xăng-ti-mét\?$/);
    expect(r('circleInSquareS', { s: 12 })).toBe(
      'Hình tròn tâm O nằm trong hình vuông ABCD và chạm vào cả bốn cạnh của hình vuông. Cạnh hình vuông dài 12 cm.',
    );
  });
});
