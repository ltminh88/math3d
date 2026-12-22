// The hint colours the two parts of the log. The bands must meet exactly at M: overlapping ends
// made two equal parts look unequal and gave the second part a piece of the first.
import { Color, type Mesh, Scene } from 'three';
import { describe, expect, it } from 'vitest';
import { valleyItemForSkill } from '../../geometry/geometry-item-for-skill';
import { mulberry32 } from '../../learning/seeded-rng';
import type { SkillTier } from '../../learning/skill-tiers';
import { layoutFigure } from './valley-figure-layout';
import { ValleyFigureView } from './valley-figure-view';
import { VALLEY_COLORS } from './valley-layout-constants';

/** Left and right end of everything drawn in `color`. */
function span(scene: Scene, color: number): readonly [number, number] {
  const { geometry } = scene.getObjectByName('valley-figure') as Mesh;
  const position = geometry.getAttribute('position');
  const painted = geometry.getAttribute('color');
  const want = new Color(color);
  const xs: number[] = [];
  for (let i = 0; i < position.count; i++) {
    const off =
      Math.abs(painted.getX(i) - want.r) +
      Math.abs(painted.getY(i) - want.g) +
      Math.abs(painted.getZ(i) - want.b);
    if (off < 1e-4) xs.push(position.getX(i));
  }
  return [Math.min(...xs), Math.max(...xs)];
}

function bands(skillId: string, tier: SkillTier, seed: number) {
  const layout = layoutFigure(valleyItemForSkill(skillId, mulberry32(seed), tier));
  const log = layout.draws.find((d) => d.kind === 'log');
  if (log?.kind !== 'log') throw new Error('no log on the board');
  const scene = new Scene();
  new ValleyFigureView(scene).show(layout, { picked: null, selected: new Set(), aid: true });
  return {
    m: log.split[0],
    am: span(scene, VALLEY_COLORS.halfA),
    mb: span(scene, VALLEY_COLORS.halfB),
  };
}

describe('the two coloured parts of the log', () => {
  it.each([
    ['geo-midpoint', 1],
    ['geo-midpoint', 2],
    ['geo-midpoint', 3],
    ['geo-midpoint-length', 1],
    ['geo-midpoint-length', 2],
    ['geo-midpoint-length', 3],
  ] as const)('%s tier %i: the bands meet at M', (skillId, tier) => {
    for (let seed = 1; seed <= 40; seed++) {
      const { m, am, mb } = bands(skillId, tier, seed);
      expect(am[1], `#${seed} end of AM`).toBeCloseTo(m, 4);
      expect(mb[0], `#${seed} start of MB`).toBeCloseTo(m, 4);
    }
  });
});
