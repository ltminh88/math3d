// Pure screen layout of a lettered figure (Math plan Phase 11): the polygon, its extra segments,
// a dot per lettered point and the letters, fitted to scale into a 320 × 260 picture (y up in
// the scene, y down on screen). A letter sits LABEL_GAP px from its point, away from the
// figure's centre when that spot is clear, else in the clearest of 16 directions. The
// generators redraw a figure whose letters cannot all be placed clear (`isReadableLayout`).
import type { Point, ShapeFigure } from './geo-scene-types';

export const LABELLED_SHAPE_SIZE = { width: 320, height: 260 } as const;
const PAD = 36;
const LABEL_GAP = 18;
/** Clearances in px: letter to letter, letter to another dot, letter to a line, to the edge. */
const CLEAR = { label: 20, dot: 13, line: 9, edge: 10 } as const;

type P = readonly [number, number];
type Label = { readonly x: number; readonly y: number; readonly text: string };

export interface LabelledShapeLayout {
  readonly polygon: readonly P[];
  readonly chords: readonly (readonly [P, P])[];
  readonly dots: readonly P[];
  readonly labels: readonly Label[];
}

const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function distToSegment(p: P, a: P, b: P): number {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(
    0,
    Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)),
  );
  return dist(p, [a[0] + t * dx, a[1] + t * dy]);
}

/** How clear a letter at `at` is (≥ 0 when every clearance holds). */
function slack(
  at: P,
  own: number,
  dots: readonly P[],
  lines: readonly (readonly [P, P])[],
  placed: readonly P[],
): number {
  const { width, height } = LABELLED_SHAPE_SIZE;
  const edge = Math.min(at[0], width - at[0], at[1], height - at[1]) - CLEAR.edge;
  const dot = Math.min(...dots.filter((_, i) => i !== own).map((d) => dist(at, d) - CLEAR.dot));
  const line = Math.min(...lines.map(([a, b]) => distToSegment(at, a, b) - CLEAR.line));
  const label = Math.min(Infinity, ...placed.map((q) => dist(at, q) - CLEAR.label));
  return Math.min(edge, dot, line, label);
}

const DIRECTIONS = Array.from({ length: 16 }, (_, k) => (k * Math.PI) / 8);

export function layoutLabelledShape(fig: ShapeFigure): LabelledShapeLayout {
  const { width, height } = LABELLED_SHAPE_SIZE;
  const marks = fig.marks ?? [];
  const all: readonly Point[] = [...fig.vertices, ...marks.map((m) => m.at)];
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  const scale = Math.min(
    (width - 2 * PAD) / Math.max(maxX - minX, 1),
    (height - 2 * PAD) / Math.max(maxY - minY, 1),
  );
  const ox = (width - (maxX - minX) * scale) / 2;
  const oy = (height - (maxY - minY) * scale) / 2;
  const toScreen = (p: Point): P => [ox + (p[0] - minX) * scale, oy + (maxY - p[1]) * scale];
  const polygon = fig.vertices.map(toScreen);
  const chords = (fig.chords ?? []).map(([a, b]) => [toScreen(a), toScreen(b)] as const);
  const lines = [
    ...polygon.map((p, i) => [p, polygon[(i + 1) % polygon.length] as P] as const),
    ...chords,
  ];
  const centre: P = [
    polygon.reduce((s, p) => s + p[0], 0) / polygon.length,
    polygon.reduce((s, p) => s + p[1], 0) / polygon.length,
  ];
  const dots = all.map(toScreen);
  const texts = [...(fig.vertexLabels ?? []), ...marks.map((m) => m.label)];
  const placed: P[] = [];
  const labels = dots.map((d, i) => {
    const [dx, dy] = [d[0] - centre[0], d[1] - centre[1]];
    const len = Math.hypot(dx, dy);
    const away: P =
      len < 1
        ? [d[0], d[1] - LABEL_GAP]
        : [d[0] + (dx / len) * LABEL_GAP, d[1] + (dy / len) * LABEL_GAP];
    let best = away;
    if (slack(away, i, dots, lines, placed) < 0)
      for (const a of DIRECTIONS) {
        const at: P = [d[0] + Math.cos(a) * LABEL_GAP, d[1] + Math.sin(a) * LABEL_GAP];
        if (slack(at, i, dots, lines, placed) > slack(best, i, dots, lines, placed)) best = at;
      }
    placed.push(best);
    return { x: best[0], y: best[1], text: texts[i] as string };
  });
  return { polygon, chords, dots, labels };
}

/** Every letter keeps its clearances (the generators redraw a figure otherwise). */
export function isReadableLayout(l: LabelledShapeLayout): boolean {
  const lines = [
    ...l.polygon.map((p, i) => [p, l.polygon[(i + 1) % l.polygon.length] as P] as const),
    ...l.chords,
  ];
  const at = l.labels.map((x): P => [x.x, x.y]);
  return at.every((p, i) => slack(p, i, l.dots, lines, at.slice(0, i)) >= 0);
}
