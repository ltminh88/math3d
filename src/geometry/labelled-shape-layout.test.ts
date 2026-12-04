// Lettered figures (Math plan Phase 11) must be readable on a 360 px phone: the picture is
// 320 px wide (drawn ~1:1), every letter keeps clear of the other letters, of the points and of
// every drawn line, and stays inside the picture. Swept over the generators' real figures.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ShapeFigure } from './geo-scene-types';
import { geometryItemForSkill } from './geometry-item-for-skill';
import { LABELLED_SHAPE_SIZE, layoutLabelledShape } from './labelled-shape-layout';

type P = readonly [number, number];
const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function distToSegment(p: P, a: P, b: P): number {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(
    0,
    Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)),
  );
  return dist(p, [a[0] + t * dx, a[1] + t * dy]);
}

function figures(): ShapeFigure[] {
  const out: ShapeFigure[] = [];
  for (const tier of [1, 2, 3] as SkillTier[])
    for (let seed = 0; seed < 1500; seed++) {
      const item = geometryItemForSkill('geo-shape-classify', mulberry32(seed), tier);
      if (item.scene.kind !== 'shapes') continue;
      const [f] = item.scene.shapes;
      if (f?.vertexLabels) out.push(f);
    }
  return out;
}

describe('lettered figure layout (Math Phase 11)', () => {
  it('maps every point, keeps letters apart, off the lines and inside the picture', () => {
    const all = figures();
    expect(all.length).toBeGreaterThan(500);
    const { width, height } = LABELLED_SHAPE_SIZE;
    for (const f of all) {
      const l = layoutLabelledShape(f);
      const where = JSON.stringify(f);
      expect(l.dots).toHaveLength(f.vertices.length + (f.marks?.length ?? 0));
      expect(l.labels.map((x) => x.text)).toEqual([
        ...(f.vertexLabels ?? []),
        ...(f.marks ?? []).map((m) => m.label),
      ]);
      const segments: (readonly [P, P])[] = [
        ...l.polygon.map((p, i) => [p, l.polygon[(i + 1) % l.polygon.length] as P] as const),
        ...l.chords,
      ];
      l.labels.forEach((a, i) => {
        const at: P = [a.x, a.y];
        expect(a.x >= 10 && a.x <= width - 10 && a.y >= 10 && a.y <= height - 10, where).toBe(true);
        l.labels.forEach((b, j) => {
          if (j > i) expect(dist(at, [b.x, b.y]), where).toBeGreaterThanOrEqual(20);
        });
        l.dots.forEach((d, j) => {
          if (j !== i) expect(dist(at, d), `${a.text} dot ${where}`).toBeGreaterThanOrEqual(13);
        });
        for (const [s, e] of segments)
          expect(distToSegment(at, s, e), `${a.text} line ${where}`).toBeGreaterThanOrEqual(9);
      });
    }
  });

  it('draws to scale: equal grid lengths stay equal on screen', () => {
    const f: ShapeFigure = {
      label: 'A',
      rotationDeg: 0,
      vertices: [
        [0, 4],
        [9, 4],
        [9, 0],
        [0, 0],
      ],
      vertexLabels: ['A', 'B', 'C', 'D'],
    };
    const [a, b, c, d] = layoutLabelledShape(f).polygon as [P, P, P, P];
    expect(dist(a, b)).toBeCloseTo(dist(c, d), 6);
    expect(dist(a, b) / dist(b, c)).toBeCloseTo(9 / 4, 6);
    expect(a[1]).toBeLessThan(d[1]);
  });
});
