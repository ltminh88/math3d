// M3 geometry forms: the second situation of each skill is drawn at every tier,
// fingerprints are distinct per story key, every prompt renders fully in vi and
// en (geo-collinear is a point-path skill, so the geometry-strings test does
// not cover it), and the two new-logic forms hold their oracles over 2000
// seeds per tier: the claimed right-angle count is balanced ~50% true, and
// "how many more shapes" is always 2–4 above the count.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { itemFingerprint } from '../practice/item-fingerprint';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import type { GeoItem } from './geo-scene-types';
import { geometryItemForSkill } from './geometry-item-for-skill';
import { renderGeometryPrompt } from './geometry-strings';
import { promptsOf, UNRENDERED } from './geometry-test-prompts';

afterEach(() => setLanguage('vi'));

const TIERS = [1, 2, 3] as SkillTier[];
const draw = (id: string, seed: number, tier: SkillTier) =>
  geometryItemForSkill(id, mulberry32(seed), tier);

const KEYS: Readonly<Record<string, Readonly<Record<SkillTier, readonly string[]>>>> = {
  'geo-circle-parts': {
    1: ['circleParts', 'circleClock', 'circleWheel'],
    2: ['circleParts', 'circleClock', 'circleWheel'],
    3: ['circleParts', 'circleClock', 'circleWheel'],
  },
  'geo-right-angle': {
    1: ['rightAngle', 'rightAngleObjects'],
    2: ['rightAngle', 'rightAngleObjects'],
    3: ['rightAngle', 'rightAngleObjects'],
  },
  'geo-count-right-angles': {
    1: ['countRight', 'countRightClaim'],
    2: ['countRight', 'countRightClaim'],
    3: ['mostRight', 'countRightClaim'],
  },
  'geo-shape-count': {
    1: ['countShapes', 'countMoreRect', 'countMoreTri'],
    2: ['countShapes', 'countMoreRect', 'countMoreTri'],
    3: ['countShapes', 'countMoreRect', 'countMoreTri'],
  },
  'geo-collinear': {
    1: ['colPickLook', 'colFencePick'],
    2: ['colPickLook', 'colFencePick', 'colCheckLook', 'colFenceCheck'],
    3: [
      'colPickLook',
      'colFencePick',
      'colCheckLook',
      'colFenceCheck',
      'colCountLook',
      'colFenceCount',
    ],
  },
};

/** The numeric answer of a number step, or of a choice step with one correct quantity. */
const numericAnswer = (step: ReasoningStep): number | null => {
  if (step.kind === 'number') return step.answer;
  if (step.kind === 'choice' || step.kind === 'multi') {
    const correct = step.options.filter((o) => o.correct);
    if (correct.length !== 1) return null;
    const n = correct[0]?.label.params?.n;
    return typeof n === 'number' ? n : null;
  }
  return null;
};

describe('M3 geometry forms', () => {
  it('tiers gate the forms; every form is drawn and fingerprints distinctly', {
    timeout: 30_000,
  }, () => {
    for (const [id, byTier] of Object.entries(KEYS))
      for (const tier of TIERS) {
        const keys = new Set<string>();
        const prints = new Map<string, Set<number>>();
        const firstByKey = new Map<string, GeoItem>();
        for (let seed = 0; seed < 1000; seed++) {
          const item = draw(id, seed, tier);
          keys.add(item.story.key);
          if (!firstByKey.has(item.story.key)) firstByKey.set(item.story.key, item);
          prints.set(
            item.story.key,
            (prints.get(item.story.key) ?? new Set()).add(itemFingerprint(item)),
          );
        }
        expect([...keys].sort(), `${id} t${tier}`).toEqual([...byTier[tier]].sort());
        const firsts = [...firstByKey.values()].map(itemFingerprint);
        expect(new Set(firsts).size, `${id} t${tier}`).toBe(firsts.length);
        for (const [k, set] of prints) expect(set.size, `${id} t${tier} ${k}`).toBeGreaterThan(1);
      }
  });

  it('every prompt of every item renders fully in vi and en', () => {
    for (const lang of ['vi', 'en'] as const) {
      setLanguage(lang);
      for (const id of Object.keys(KEYS))
        for (const tier of TIERS)
          for (let seed = 0; seed < 40; seed++)
            for (const p of promptsOf(draw(id, seed, tier))) {
              const text = renderGeometryPrompt(p);
              expect(text, `${lang} ${id} ${p.key}`).not.toMatch(UNRENDERED);
              expect(text.length).toBeGreaterThan(0);
            }
    }
    setLanguage('vi');
  });

  it('countRightClaim: the claim is true exactly when n is the true count, ~50% true', {
    timeout: 30_000,
  }, () => {
    for (const tier of TIERS) {
      let claims = 0;
      let trues = 0;
      for (let seed = 0; seed < 2000; seed++) {
        const item = draw('geo-count-right-angles', seed, tier);
        if (item.story.key !== 'countRightClaim') continue;
        claims++;
        const step = item.steps[0] as ReasoningStep;
        expect(step.kind, `t${tier} #${seed}`).toBe('verdict');
        if (step.kind !== 'verdict') continue;
        const scene = (item as GeoItem).scene;
        expect(scene.kind).toBe('shapes');
        const corners = scene.kind === 'shapes' ? (scene.shapes[0]?.vertices.length ?? 0) : 0;
        const k = item.work[0] as number;
        const n = Number(step.statement.params?.n);
        expect(n, `t${tier} #${seed} claim within the corners`).toBeGreaterThanOrEqual(0);
        expect(n, `t${tier} #${seed} claim within the corners`).toBeLessThanOrEqual(corners);
        expect(step.answer, `t${tier} #${seed} true iff n is the count`).toBe(n === k);
        if (step.answer) {
          trues++;
          expect(step.fix, `t${tier} #${seed} no fix for a true claim`).toBeUndefined();
        } else {
          expect(step.fix?.answer, `t${tier} #${seed} fix is the true count`).toBe(k);
        }
      }
      expect(claims, `t${tier} claims drawn`).toBeGreaterThanOrEqual(200);
      const ratio = trues / claims;
      expect(ratio, `t${tier} true-claim ratio`).toBeGreaterThanOrEqual(0.4);
      expect(ratio, `t${tier} true-claim ratio`).toBeLessThanOrEqual(0.6);
    }
  });

  it('countMore: the answer is the target minus the count, always 2–4', { timeout: 30_000 }, () => {
    for (const tier of TIERS) {
      let mores = 0;
      for (let seed = 0; seed < 2000; seed++) {
        const item = draw('geo-shape-count', seed, tier);
        if (item.story.key !== 'countMoreRect' && item.story.key !== 'countMoreTri') continue;
        mores++;
        const where = `t${tier} #${seed} ${item.story.key}`;
        const target = Number(item.story.params?.target);
        const count = item.work[0] as number;
        expect(count, `${where} count`).toBeGreaterThanOrEqual(3);
        expect(count, `${where} count`).toBeLessThanOrEqual(10);
        expect(target, `${where} target`).toBeGreaterThan(count);
        expect(target, `${where} target`).toBeLessThanOrEqual(14);
        const answer = numericAnswer(item.steps[0] as ReasoningStep);
        expect(answer, `${where} answer is target minus count`).toBe(target - count);
        expect(answer, `${where} answer is 2–4`).toBeGreaterThanOrEqual(2);
        expect(answer, `${where} answer is 2–4`).toBeLessThanOrEqual(4);
        const scene = (item as GeoItem).scene;
        expect(scene.kind, where).toBe('figure');
      }
      expect(mores, `t${tier} more-forms drawn`).toBeGreaterThanOrEqual(200);
    }
  });
});
