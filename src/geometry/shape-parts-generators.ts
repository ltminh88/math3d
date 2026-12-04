// Vertices and sides of a lettered figure (Math plan Phase 11, KNTT T1 B19). Tier 1: four
// marked points — one vertex, one on a side, one inside, one outside — which is a vertex?
// Tier 2: figure ABC / ABCD with a point on a side, a segment to another point (triangle) or a
// diagonal (quadrilateral): which drawn segment is a side? Tier 3: opposite sides of a
// rectangle are equal (find CD), then the ant's walk around the card (the four sides added).
import { pick, type Rng, randInt, shuffle } from '../learning/seeded-rng';
import { type Candidate, numberStep, optionsFrom, ref } from '../reasoning/reasoning-distractors';
import type { ReasoningStep } from '../reasoning/reasoning-types';
import type { GeoGenerator, Point, ShapeFigure } from './geo-scene-types';
import { geoItem, qtyChoiceStep, scene, spreadCandidates } from './geometry-distractors';
import { isReadableLayout, layoutLabelledShape } from './labelled-shape-layout';
import { makeShape, SHAPE_FACTS, type ShapeKind } from './polygon-templates';

const TRIANGLES: readonly ShapeKind[] = ['triangle', 'rightTriangle'];
const QUADS: readonly ShapeKind[] = ['rect', 'square', 'parallelogram', 'trapezoid', 'rhombus'];
const NAMES: Readonly<Record<3 | 4, readonly string[]>> = {
  3: ['ABC', 'MNP', 'DEG', 'HIK'],
  4: ['ABCD', 'MNPQ', 'DEGH', 'EGHK'],
};
const EXTRA = ['A', 'B', 'C', 'D', 'E', 'G', 'H', 'I', 'K', 'M', 'N', 'P', 'Q'];

const r2 = (x: number) => Math.round(x * 100) / 100;
const mid = (a: Point, b: Point): Point => [r2((a[0] + b[0]) / 2), r2((a[1] + b[1]) / 2)];
const at = (vs: readonly Point[], i: number) => vs[i % vs.length] as Point;

/** The point `d` grid units outside side i, from its middle (works for either turning). */
function outsideOf(vs: readonly Point[], i: number, d: number): Point {
  const [a, b] = [at(vs, i), at(vs, i + 1)];
  const area = vs.reduce((s, p, k) => s + p[0] * at(vs, k + 1)[1] - at(vs, k + 1)[0] * p[1], 0);
  const [ex, ey] = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(ex, ey);
  const sign = area > 0 ? 1 : -1;
  const m = mid(a, b);
  return [r2(m[0] + (sign * ey * d) / len), r2(m[1] - (sign * ex * d) / len)];
}

const centroid = (vs: readonly Point[]): Point => [
  r2(vs.reduce((s, p) => s + p[0], 0) / vs.length),
  r2(vs.reduce((s, p) => s + p[1], 0) / vs.length),
];

const lettered = (rng: Rng) => {
  const kind = pick(rng, [...TRIANGLES, ...QUADS]);
  const vertices = makeShape(rng, kind);
  const names = pick(rng, NAMES[vertices.length as 3 | 4]).split('');
  const extra = shuffle(
    rng,
    EXTRA.filter((l) => !names.includes(l)),
  );
  return { cls: SHAPE_FACTS[kind].cls, vertices, names, extra };
};

type Fig = Omit<ShapeFigure, 'label' | 'rotationDeg'>;
const figure = (fig: Fig): ShapeFigure => ({ label: 'A', rotationDeg: 0, ...fig });
const figureScene = (fig: Fig) => scene({ kind: 'shapes', shapes: [figure(fig)] });

/** Draws until every letter of the figure can be placed clear (bounded, like Phase 10). */
function readable<T extends { fig: Fig }>(rng: Rng, build: (rng: Rng) => T): T {
  let out = build(rng);
  for (let i = 0; i < 40 && !isReadableLayout(layoutLabelledShape(figure(out.fig))); i++)
    out = build(rng);
  return out;
}

const letterLabel = (l: string) => ref('letter', { l });

function vertexFigure(rng: Rng) {
  const { cls, vertices, names, extra } = lettered(rng);
  const n = vertices.length;
  const side = randInt(rng, 0, n - 1);
  const away = side + randInt(rng, 1, n - 1);
  const [s, c, o] = extra as [string, string, string];
  const marks = [
    { label: s, at: mid(at(vertices, side), at(vertices, side + 1)) },
    { label: c, at: centroid(vertices) },
    { label: o, at: outsideOf(vertices, away, 1.5) },
  ];
  return { cls, names, extra: [s, c, o], fig: { vertices, vertexLabels: names, marks } };
}

export const nameVerticesForm: GeoGenerator = (rng, tier) => {
  const { cls, names, extra, fig } = readable(rng, vertexFigure);
  const [s, c, o] = extra as [string, string, string];
  const wrong = [s, c, o].map((value) => ({ value, misconception: 'near-miss' as const }));
  const options = optionsFrom(rng, pick(rng, names), wrong, letterLabel);
  const step: ReasoningStep = {
    kind: 'choice',
    prompt: ref('askVertexOf', { shape: `i:shape_${cls}` }),
    options,
  };
  return geoItem('geo-shape-classify', tier, ref('vertexLook'), [step], figureScene(fig), null);
};

function sideFigure(rng: Rng) {
  const { cls, vertices, names, extra } = lettered(rng);
  const n = vertices.length;
  const k = randInt(rng, 0, n === 3 ? 2 : 1);
  const [m, q] = extra as [string, string];
  const sideM = n === 3 ? pick(rng, [k, k + 2]) % 3 : randInt(rng, 0, 3);
  const sideN = n === 3 ? (k + 1) % 3 : (sideM + randInt(rng, 1, 3)) % 4;
  const point = (i: number) => mid(at(vertices, i), at(vertices, i + 1));
  const marks = [
    { label: m, at: point(sideM) },
    { label: q, at: point(sideN) },
  ];
  const chordEnd = n === 3 ? q : (names[k + 2] as string);
  const chord: [Point, Point] = [at(vertices, k), n === 3 ? point(sideN) : at(vertices, k + 2)];
  const fig = { vertices, vertexLabels: names, marks, chords: [chord] };
  return { cls, names, n, k, m, q, sideM, sideN, chordEnd, fig };
}

export const nameSidesForm: GeoGenerator = (rng, tier) => {
  const { cls, names, n, k, m, q, sideM, sideN, chordEnd, fig } = readable(rng, sideFigure);
  const parts = (i: number, l: string) => [`${names[i]}${l}`, `${l}${names[(i + 1) % n]}`];
  const wrong = [
    `${names[k]}${chordEnd}`,
    ...shuffle(rng, [...parts(sideM, m), ...parts(sideN, q)]).slice(0, 2),
  ].map((value) => ({ value, misconception: 'near-miss' as const }));
  const i = randInt(rng, 0, n - 1);
  const right = `${names[i]}${names[(i + 1) % n]}`;
  const segLabel = (v: string) => ref('seg', { a: v[0] as string, b: v[1] as string });
  const options = optionsFrom(rng, right, wrong, segLabel);
  const shape = `i:shape_${cls}`;
  const name = names.join('');
  const step: ReasoningStep = {
    kind: 'choice',
    prompt: ref('askSideOf', { shape, name }),
    options,
  };
  const story = ref('sideLook', { shape, name });
  return geoItem('geo-shape-classify', tier, story, [step], figureScene(fig), null);
};

const RECT_SIDE = [3, 16] as const;

export const rectOppositeForm: GeoGenerator = (rng, tier) => {
  const a = randInt(rng, ...RECT_SIDE);
  const bs = Array.from({ length: 14 }, (_, k) => k + 3).filter(
    (b) => Math.abs(a - b) >= 3 && Math.max(a, b) <= 3 * Math.min(a, b),
  );
  const b = pick(rng, bs);
  const vertices: Point[] = [
    [0, b],
    [a, b],
    [a, 0],
    [0, 0],
  ];
  const askCD = rng() < 0.5;
  const walk = 2 * (a + b);
  const c = (value: number, misconception: Candidate<number>['misconception']) => ({
    value,
    misconception,
  });
  const half = c(a + b, 'half-perimeter');
  const bothOdd = a % 2 === 1 && b % 2 === 1;
  const below = [c(2 * a + b, 'one-side-missed'), c(a + 2 * b, 'one-side-missed')];
  if (!bothOdd) below.push(half);
  const above = [...new Set([4 * Math.max(a, b), walk + a, walk + b])].map((v) =>
    c(v, 'near-miss'),
  );
  const wrong = bothOdd
    ? [half, ...spreadCandidates(rng, below, above, 2)]
    : spreadCandidates(rng, below, above, 3);
  const steps = [
    numberStep(ref(askCD ? 'askSideCD' : 'askSideDA'), askCD ? a : b),
    qtyChoiceStep(rng, ref('askAntWalk'), walk, 'cm', wrong),
  ];
  const sc = figureScene({ vertices, vertexLabels: ['A', 'B', 'C', 'D'] });
  const story = ref('rectOpposite', { a, b });
  return geoItem('geo-shape-classify', tier, story, steps, sc, 'cm', [askCD ? a : b, walk]);
};
