import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { skillEntry } from '../learning/skill-catalog';
import type { SkillTier } from '../learning/skill-tiers';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import { allTriples, isCollinear, minHeight } from './collinear-point-templates';
import type { GeoItem, SceneBody } from './geo-scene-types';
import { geometryItemForSkill, isGeometrySkill } from './geometry-item-for-skill';
import { lastValue } from './geometry-test-oracles';
import { sweepItem } from './geometry-test-sweep';
import { layoutPointPath } from './point-path-layout';
import { sideLength, type Vec } from './point-path-templates';

type PointPath = Extract<SceneBody, { kind: 'point-path' }>;
const IDS = ['geo-polyline-length', 'geo-collinear'] as const;

const pp = (i: GeoItem): PointPath => {
  expect(i.scene.kind).toBe('point-path');
  return i.scene as PointPath;
};
const at = (s: PointPath, l: string): Vec => {
  const p = s.points.find((q) => q.label === l);
  if (!p) throw new Error(`no point ${l}`);
  return [p.x, p.y];
};
const drawn = (s: PointPath, path: readonly string[]) =>
  path.slice(1).map((l, i) => sideLength(at(s, path[i] as string), at(s, l)));
const labelOf = (s: PointPath, a: string, b: string) =>
  s.sideLabels.find((l) => l.from === a && l.to === b);
const p = (i: GeoItem, k: string) => i.story.params?.[k];
const choice = (step: ReasoningStep | undefined) => {
  if (step?.kind !== 'choice') throw new Error('choice step expected');
  return step;
};
const tripleOf = (s: PointPath, params: Record<string, unknown> | undefined) => {
  const ix = ['a', 'b', 'c'].map((k) => s.points.findIndex((q) => q.label === params?.[k]));
  return ix as unknown as [number, number, number];
};
const coords = (s: PointPath): Vec[] => s.points.map((q) => [q.x, q.y]);
const collinearCount = (s: PointPath) =>
  allTriples(s.points.length).filter((t) => isCollinear(coords(s), t)).length;

const textSides = (i: GeoItem) => {
  const s = pp(i);
  const [path] = s.paths;
  expect(s.sideLabels).toEqual([]);
  expect(drawn(s, path as string[])).toEqual(
    ['a', 'b', 'c', 'd'].slice(0, (path?.length ?? 1) - 1).map((k) => p(i, k)),
  );
  for (const len of drawn(s, path as string[]))
    expect(len >= 2 && len <= 15, `side ${len}`).toBe(true);
  expect(lastValue(i)).toBe(drawn(s, path as string[]).reduce((a, b) => a + b, 0));
};

/** Independent answers, from the scene's raw coordinates and labels. */
const ORACLE: Record<string, (i: GeoItem) => void> = {
  polyText2: textSides,
  polyText3: textSides,
  polyText4: textSides,
  polyScene: (i) => {
    const s = pp(i);
    const path = s.paths[0] as string[];
    const sides = drawn(s, path);
    for (const [k, to] of path.slice(1).entries())
      expect(labelOf(s, path[k] as string, to)?.value).toBe(sides[k]);
    for (const len of sides) expect(len >= 2 && len <= 15, `side ${len}`).toBe(true);
    expect(lastValue(i)).toBe(sides.reduce((a, b) => a + b, 0));
  },
  polyEqual: (i) => {
    const s = pp(i);
    const sides = drawn(s, s.paths[0] as string[]);
    expect(sides.length).toBe(p(i, 'n'));
    for (const len of sides) expect(len).toBe(p(i, 'a'));
    expect(lastValue(i)).toBe(sides.length * Number(p(i, 'a')));
  },
  polyMixed: (i) => {
    const s = pp(i);
    const path = s.paths[0] as string[];
    const sides = drawn(s, path);
    const mm = path.slice(1).map((to, k) => {
      const l = labelOf(s, path[k] as string, to);
      if (!l) throw new Error('mixed sides are all labelled');
      if (l.unit === 'mm') expect(l.value % 10, 'mm side is not whole cm').not.toBe(0);
      return l.unit === 'cm' ? l.value * 10 : l.value;
    });
    expect(mm).toEqual(sides);
    expect(new Set(s.sideLabels.map((l) => l.unit)).size).toBe(2);
    expect(lastValue(i)).toBe(mm.reduce((a, b) => a + b, 0));
    expect(i.unit).toBe('mm');
  },
  polyCompare: (i) => {
    const s = pp(i);
    expect(s.paths).toHaveLength(2);
    const totals = s.paths.map((path) => {
      path.slice(1).forEach((to, k) => {
        const l = labelOf(s, path[k] as string, to);
        expect(l?.value).toBe(sideLength(at(s, path[k] as string), at(s, to)));
      });
      return drawn(s, path).reduce((a, b) => a + b, 0);
    });
    const right = choice(i.steps[0]).options.find((o) => o.correct)?.label;
    if (totals[0] === totals[1]) expect(right?.key).toBe('polySame');
    else
      expect(right?.params?.s).toBe(
        (s.paths[(totals[0] ?? 0) > (totals[1] ?? 0) ? 0 : 1] as string[]).join(''),
      );
  },
  colPickLook: (i) => {
    const s = pp(i);
    expect(collinearCount(s)).toBe(1);
    for (const o of choice(i.steps[0]).options)
      expect(isCollinear(coords(s), tripleOf(s, o.label.params)), JSON.stringify(o)).toBe(
        o.correct,
      );
  },
  colCheckLook: (i) => {
    const s = pp(i);
    const step = i.steps[0];
    if (step?.kind !== 'verdict') throw new Error('verdict expected');
    expect(step.answer).toBe(isCollinear(coords(s), tripleOf(s, step.statement.params)));
  },
  colCountLook: (i) => {
    const s = pp(i);
    const n = collinearCount(s);
    expect(n >= 1 && n <= 3).toBe(true);
    expect(lastValue(i)).toBe(n);
  },
  // M3 (T28): the fence-post stories keep the legacy points and steps, so
  // their keys reuse the legacy oracle.
  colFencePick: (i) => ORACLE.colPickLook?.(i),
  colFenceCheck: (i) => ORACLE.colCheckLook?.(i),
  colFenceCount: (i) => ORACLE.colCountLook?.(i),
};

describe('polyline + collinear generators (Math Phase 10)', () => {
  it('dispatch and catalog know both skills, with their lessons', () => {
    for (const id of IDS) expect(isGeometrySkill(id), id).toBe(true);
    expect(skillEntry('geo-polyline-length')?.lesson).toBe('T1 B7, B43, T2 B58');
    expect(skillEntry('geo-collinear')?.lesson).toBe('T1 B7, B16');
  });

  for (const id of IDS)
    it(`${id}: exact answers, clean scenes, numbers <= 100, deterministic`, () => {
      expect(isGeometrySkill(id)).toBe(true);
      for (const tier of [1, 2, 3] as SkillTier[])
        for (let seed = 0; seed < 600; seed++) {
          const item = geometryItemForSkill(id, mulberry32(seed), tier);
          sweepItem(item, id, tier, seed);
          const s = pp(item);
          expect(layoutPointPath(s), `${id} t${tier} #${seed} layout`).not.toBeNull();
          if (id === 'geo-collinear')
            for (const t of allTriples(s.points.length))
              if (!isCollinear(coords(s), t))
                expect(minHeight(coords(s), t)).toBeGreaterThanOrEqual(1);
          const oracle = ORACLE[item.story.key];
          expect(oracle, `oracle for ${item.story.key}`).toBeDefined();
          oracle?.(item);
          if (seed < 20) expect(geometryItemForSkill(id, mulberry32(seed), tier)).toEqual(item);
        }
    });
});
