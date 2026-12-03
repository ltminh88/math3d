import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { SceneBody } from './geo-scene-types';
import { geometryItemForSkill, POINT_PATH_SKILLS } from './geometry-item-for-skill';
import { boxesOverlap, boxHitsSide, layoutPointPath, POINT_PATH_VIEW } from './point-path-layout';

type PointPath = Extract<SceneBody, { kind: 'point-path' }>;

const sceneOf = (id: string, seed: number, tier: SkillTier) =>
  geometryItemForSkill(id, mulberry32(seed), tier).scene as PointPath;

describe('point-path layout (Math Phase 10)', () => {
  it('every generated scene: labels inside, apart, off the sides; fits a phone', {
    timeout: 30_000,
  }, () => {
    for (const id of POINT_PATH_SKILLS)
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 400; seed++) {
          const s = sceneOf(id, seed, tier);
          const where = `${id} t${tier} #${seed}`;
          const l = layoutPointPath(s);
          if (!l) throw new Error(`${where}: no layout`);
          expect(l.width).toBe(POINT_PATH_VIEW.width);
          // 40vh of a 740 px phone is ~296 px: the picture is never scaled below its font size.
          expect(l.height, where).toBeLessThanOrEqual(260);
          expect(l.labels).toHaveLength(s.points.length + s.sideLabels.length);
          for (const [i, b] of l.labels.entries()) {
            expect(b.x - b.w / 2 >= 0 && b.x + b.w / 2 <= l.width, `${where} ${b.text} x`).toBe(
              true,
            );
            expect(b.y - b.h / 2 >= 0 && b.y + b.h / 2 <= l.height, `${where} ${b.text} y`).toBe(
              true,
            );
            for (const o of l.labels.slice(i + 1))
              expect(boxesOverlap(b, o), `${where} ${b.text}/${o.text}`).toBe(false);
            for (const side of l.sides)
              expect(boxHitsSide(side, b), `${where} ${b.text}`).toBe(false);
          }
          for (const [x1, y1, x2, y2] of l.sides)
            expect(Math.hypot(x2 - x1, y2 - y1)).toBeGreaterThanOrEqual(POINT_PATH_VIEW.minSidePx);
          if (s.paths.length === 0) {
            // Loose points: 2 grid units apart is at least 48 px on the picture.
            for (const [i, a] of l.dots.entries())
              for (const b of l.dots.slice(i + 1))
                expect(Math.hypot(a.x - b.x, a.y - b.y), where).toBeGreaterThanOrEqual(48);
          }
        }
  });

  it('refuses a side too short to label', () => {
    const tiny: PointPath = {
      kind: 'point-path',
      points: [
        { label: 'A', x: 0, y: 0 },
        { label: 'B', x: 1, y: 0 },
        { label: 'C', x: 40, y: 0 },
        { label: 'D', x: 40, y: 30 },
      ],
      paths: [['A', 'B', 'C', 'D']],
      sideLabels: [],
    };
    expect(layoutPointPath(tiny)).toBeNull();
  });

  it('places side lengths as "value unit" next to their side', () => {
    const s: PointPath = {
      kind: 'point-path',
      points: [
        { label: 'A', x: 0, y: 4 },
        { label: 'B', x: 3, y: 0 },
        { label: 'C', x: 9, y: 0 },
      ],
      paths: [['A', 'B', 'C']],
      sideLabels: [
        { from: 'A', to: 'B', value: 5, unit: 'cm' },
        { from: 'B', to: 'C', value: 6, unit: 'cm' },
      ],
    };
    const l = layoutPointPath(s);
    expect(l?.labels.map((b) => b.text)).toEqual(['A', 'B', 'C', '5 cm', '6 cm']);
  });
});
