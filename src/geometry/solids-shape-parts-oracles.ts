// Test-only oracles (imported by *.test.ts) for the Math plan Phase 11 geometry forms: each
// answer is recomputed from the scene's raw data (solid kinds, vertex coordinates, marks,
// chords, the square around the circle), never from the generator's own bookkeeping.
import { expect } from 'vitest';
import type { ChoiceOption, ReasoningStep } from '../reasoning/reasoning-types';
import type { GeoItem, Point, ShapeFigure } from './geo-scene-types';
import { rightAngles } from './geometry-test-oracles';

type Step = Extract<ReasoningStep, { kind: 'choice' | 'multi' }>;
const choice = (s: ReasoningStep | undefined): Step => {
  if (s?.kind !== 'choice' && s?.kind !== 'multi') throw new Error('needs options');
  return s;
};
const num = (s: ReasoningStep | undefined): number => {
  if (s?.kind === 'number') return s.answer;
  return Number(choice(s).options.find((o) => o.correct)?.label.params?.n);
};
const EPS = 1e-9;
const cross = (o: Point, a: Point, b: Point) =>
  (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Strictly between a and b on segment ab. */
const onOpenSegment = (p: Point, a: Point, b: Point) =>
  Math.abs(cross(a, b, p)) < EPS &&
  dist(a, p) > EPS &&
  dist(p, b) > EPS &&
  dist(a, p) + dist(p, b) - dist(a, b) < EPS;

export type PointRole = 'vertex' | 'side' | 'inside' | 'outside';

/** Where a point sits against the convex polygon, from coordinates only. */
export function roleOf(p: Point, vs: readonly Point[]): PointRole {
  if (vs.some((v) => dist(v, p) < EPS)) return 'vertex';
  const n = vs.length;
  const sides = vs.map((v, i) => [v, vs[(i + 1) % n] as Point] as const);
  if (sides.some(([a, b]) => onOpenSegment(p, a, b))) return 'side';
  const signs = sides.map(([a, b]) => Math.sign(cross(a, b, p)));
  return signs.every((s) => s === signs[0]) ? 'inside' : 'outside';
}

/** Every labelled point of a figure (vertex letters and marks) by its letter. */
export function labelledPoints(f: ShapeFigure): Map<string, Point> {
  const at = new Map<string, Point>();
  for (const [i, l] of (f.vertexLabels ?? []).entries()) at.set(l, f.vertices[i] as Point);
  for (const m of f.marks ?? []) at.set(m.label, m.at);
  return at;
}

const figureOf = (i: GeoItem): ShapeFigure => {
  if (i.scene.kind !== 'shapes') throw new Error('needs a shapes scene');
  const [f] = i.scene.shapes;
  expect(i.scene.shapes).toHaveLength(1);
  return f as ShapeFigure;
};
const letterOf = (o: ChoiceOption) => String(o.label.params?.l);

/** The segment XY is drawn: it is a chord, or both ends lie on one side of the polygon. */
function drawn(f: ShapeFigure, x: Point, y: Point): boolean {
  const same = (p: Point, q: Point) => dist(p, q) < EPS;
  if ((f.chords ?? []).some(([a, b]) => (same(a, x) && same(b, y)) || (same(a, y) && same(b, x))))
    return true;
  const vs = f.vertices;
  return vs.some((a, k) => {
    const b = vs[(k + 1) % vs.length] as Point;
    const on = (p: Point) => same(p, a) || same(p, b) || onOpenSegment(p, a, b);
    return on(x) && on(y);
  });
}

export const P11_GEO_ORACLES: Record<string, (i: GeoItem) => void> = {
  roundSolids: (i) => {
    if (i.scene.kind !== 'solids') throw new Error('needs solids');
    const solids = i.scene.solids;
    const kind = String(i.steps[0]?.prompt.key.split('_')[1]);
    for (const s of solids) {
      const size = new Set(s.dims).size;
      if (s.solid === 'cube') expect(s.dims.length === 3 && size === 1).toBe(true);
      if (s.solid === 'box') expect(s.dims.length === 3 && size === 3).toBe(true);
      if (s.solid === 'cylinder') expect(s.dims).toHaveLength(2);
      if (s.solid === 'sphere') expect(s.dims).toHaveLength(1);
    }
    const step = choice(i.steps[0]);
    if (step.kind === 'choice') expect(new Set(solids.map((s) => s.solid)).size).toBe(4);
    const want = solids.filter((s) => s.solid === kind).map((s) => s.label);
    const got = step.options.filter((o) => o.correct).map(letterOf);
    expect(got.sort()).toEqual(want.sort());
  },
  vertexLook: (i) => {
    const f = figureOf(i);
    const at = labelledPoints(f);
    const step = choice(i.steps[0]);
    expect(step.options).toHaveLength(4);
    const roles = step.options.map((o) => roleOf(at.get(letterOf(o)) as Point, f.vertices));
    expect(new Set(roles).size, 'vertex, side, inside, outside').toBe(4);
    for (const [k, o] of step.options.entries()) expect(o.correct).toBe(roles[k] === 'vertex');
  },
  sideLook: (i) => {
    const f = figureOf(i);
    const at = labelledPoints(f);
    const n = f.vertices.length;
    const isSide = (x: string, y: string) => {
      const [a, b] = [f.vertexLabels?.indexOf(x) ?? -1, f.vertexLabels?.indexOf(y) ?? -1];
      return a >= 0 && b >= 0 && ((a + 1) % n === b || (b + 1) % n === a);
    };
    const step = choice(i.steps[0]);
    expect(step.options).toHaveLength(4);
    expect(i.story.params?.name).toBe(f.vertexLabels?.join(''));
    for (const o of step.options) {
      const [x, y] = [String(o.label.params?.a), String(o.label.params?.b)];
      expect(drawn(f, at.get(x) as Point, at.get(y) as Point), `${x}${y} drawn`).toBe(true);
      expect(o.correct, `${x}${y}`).toBe(isSide(x, y));
    }
  },
  rectOpposite: (i) => {
    const f = figureOf(i);
    const at = labelledPoints(f);
    const len = (x: string, y: string) => dist(at.get(x) as Point, at.get(y) as Point);
    expect(f.vertexLabels).toEqual(['A', 'B', 'C', 'D']);
    expect(rightAngles(f.vertices)).toBe(4);
    expect(len('A', 'B')).toBe(Number(i.story.params?.a));
    expect(len('B', 'C')).toBe(Number(i.story.params?.b));
    expect(len('A', 'B')).not.toBe(len('B', 'C'));
    const asked = i.steps[0]?.prompt.key === 'askSideCD' ? len('C', 'D') : len('D', 'A');
    expect(num(i.steps[0])).toBe(asked);
    expect(num(i.steps[1])).toBe(len('A', 'B') + len('B', 'C') + len('C', 'D') + len('D', 'A'));
  },
  circleInSquareS: (i) => {
    if (i.scene.kind !== 'circle') throw new Error('needs a circle');
    expect(i.scene.square).toEqual(['A', 'B', 'C', 'D']);
    const s = Number(i.story.params?.s);
    expect(2 * i.scene.radius).toBe(s);
    const diameter = i.steps.find((st) => st.prompt.key === 'askD');
    if (diameter) expect(num(diameter)).toBe(s);
    const radius = i.steps.find((st) => st.prompt.key === 'askR');
    if (radius) expect(num(radius) * 2).toBe(s);
    expect(diameter ?? radius).toBeDefined();
  },
  circleInSquareR: (i) => {
    if (i.scene.kind !== 'circle') throw new Error('needs a circle');
    expect(i.scene.square).toEqual(['A', 'B', 'C', 'D']);
    expect(i.scene.radius).toBe(Number(i.story.params?.r));
    expect(num(i.steps[0])).toBe(2 * i.scene.radius);
  },
};

/** Story keys of the Phase 11 forms whose answer is in centimetres. */
export const P11_CM_KEYS = ['rectOpposite', 'circleInSquareS', 'circleInSquareR'];
