// M3 geometry realism (5 skills × 3 tiers × 2000 seeds): the new situation is
// really drawn at every tier, and its numbers stay inside their real ranges —
// a claimed right-angle count never exceeds the shape's corners, "how many
// more" is always 2–4 above a count of 3–10, and every story renders cleanly.
import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n/i18n';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ReasoningItem } from '../reasoning/reasoning-types';
import type { GeoItem } from './geo-scene-types';
import { geometryItemForSkill } from './geometry-item-for-skill';
import { renderGeometryPrompt } from './geometry-strings';

afterEach(() => setLanguage('vi'));

const SKILLS = [
  'geo-circle-parts',
  'geo-right-angle',
  'geo-count-right-angles',
  'geo-shape-count',
  'geo-collinear',
] as const;
const NEW_KEYS: Readonly<Record<(typeof SKILLS)[number], readonly string[]>> = {
  'geo-circle-parts': ['circleClock', 'circleWheel'],
  'geo-right-angle': ['rightAngleObjects'],
  'geo-count-right-angles': ['countRightClaim'],
  'geo-shape-count': ['countMoreRect', 'countMoreTri'],
  'geo-collinear': ['colFencePick', 'colFenceCheck', 'colFenceCount'],
};
const TIERS: SkillTier[] = [1, 2, 3];
const SEEDS = 2000;

type P = Record<string, string | number>;
const params = (item: ReasoningItem): P => (item.story.params ?? {}) as P;
const num = (item: ReasoningItem, k: string) => Number(params(item)[k]);

function checkItem(item: ReasoningItem, where: string): void {
  const key = item.story.key;
  const scene = (item as GeoItem).scene;
  if (key === 'circleClock' || key === 'circleWheel') {
    expect(scene.kind, where).toBe('circle');
  }
  if (key === 'rightAngleObjects') {
    expect(scene.kind, where).toBe('angles');
  }
  if (key === 'countRightClaim') {
    const step = item.steps[0];
    expect(step?.kind, where).toBe('verdict');
    const corners = scene.kind === 'shapes' ? (scene.shapes[0]?.vertices.length ?? 0) : 0;
    const n = step?.kind === 'verdict' ? Number(step.statement.params?.n) : -1;
    expect(n, `${where} claim within the corners`).toBeGreaterThanOrEqual(0);
    expect(n, `${where} claim within the corners`).toBeLessThanOrEqual(corners);
  }
  if (key === 'countMoreRect' || key === 'countMoreTri') {
    const target = num(item, 'target');
    const count = item.work[0] as number;
    expect(count, `${where} count`).toBeGreaterThanOrEqual(3);
    expect(count, `${where} count`).toBeLessThanOrEqual(10);
    expect(target - count, `${where} how many more`).toBeGreaterThanOrEqual(2);
    expect(target - count, `${where} how many more`).toBeLessThanOrEqual(4);
    expect(scene.kind, where).toBe('figure');
  }
  if (key.startsWith('colFence')) {
    expect(scene.kind, where).toBe('point-path');
  }
}

describe('M3 geometry realism', () => {
  for (const skillId of SKILLS)
    for (const tier of TIERS)
      it(`${skillId} tier ${tier}: ${SEEDS} seeds`, { timeout: 20000 }, () => {
        setLanguage('vi');
        let fresh = 0;
        for (let seed = 0; seed < SEEDS; seed++) {
          const item = geometryItemForSkill(skillId, mulberry32(seed), tier);
          const where = `${skillId} t${tier} #${seed} ${item.story.key}`;
          if (NEW_KEYS[skillId].includes(item.story.key)) fresh++;
          checkItem(item, where);
          const text = renderGeometryPrompt(item.story);
          expect(text, where).not.toMatch(/còn lại 0|item_|\{/);
        }
        // The new situation must really be drawn at this tier.
        expect(fresh, `${skillId} t${tier} new situation`).toBeGreaterThanOrEqual(200);
      });
});
