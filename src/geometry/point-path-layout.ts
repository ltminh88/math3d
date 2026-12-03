// Point-path layout (Math plan Phase 10): screen positions for a `point-path` scene — the
// scaled points, path sides, point letters and side lengths — with every label placed where
// it overlaps no other label, dot or side and stays inside the picture. Pure (no DOM), so the
// generators reject a scene that cannot be laid out cleanly and the renderer only draws.
import type { SceneBody } from './geo-scene-types';

type PointPath = Extract<SceneBody, { kind: 'point-path' }>;

/** Picture width (svg units ≈ CSS px on a phone), the drawing box and the shortest side drawn. */
export const POINT_PATH_VIEW = { width: 320, boxW: 260, boxH: 190, margin: 30, minSidePx: 48 };
const MAX_SCALE = 64;
const PAD = 3;

export interface LabelBox {
  readonly text: string;
  /** Centre of the text. */
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface PointPathLayout {
  readonly width: number;
  readonly height: number;
  readonly dots: readonly { readonly label: string; readonly x: number; readonly y: number }[];
  readonly sides: readonly (readonly [number, number, number, number])[];
  /** Point letters first, then side lengths. */
  readonly labels: readonly LabelBox[];
}

/** Width of a 15 px bold label (a little wider than the real glyphs). */
export const labelWidth = (text: string): number => 10 * text.length + 6;
const LABEL_H = 20;

type Seg = readonly [number, number, number, number];

function segHitsBox(s: Seg, b: LabelBox): boolean {
  const [x0, y0, x1, y1] = s;
  const minX = b.x - b.w / 2 - PAD;
  const maxX = b.x + b.w / 2 + PAD;
  const minY = b.y - b.h / 2 - PAD;
  const maxY = b.y + b.h / 2 + PAD;
  let t0 = 0;
  let t1 = 1;
  const dx = x1 - x0;
  const dy = y1 - y0;
  for (const [p, q] of [
    [-dx, x0 - minX],
    [dx, maxX - x0],
    [-dy, y0 - minY],
    [dy, maxY - y0],
  ] as const) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) t0 = Math.max(t0, r);
      else t1 = Math.min(t1, r);
      if (t0 > t1) return false;
    }
  }
  return true;
}

export const boxesOverlap = (a: LabelBox, b: LabelBox): boolean =>
  Math.abs(a.x - b.x) * 2 < a.w + b.w + 2 * PAD && Math.abs(a.y - b.y) * 2 < a.h + b.h + 2 * PAD;

export const boxHitsSide = segHitsBox;

/** The scene laid out in a 320-wide picture, or null when a side is too short or a label has no room. */
export function layoutPointPath(scene: PointPath): PointPathLayout | null {
  const { width, boxW, boxH, margin, minSidePx } = POINT_PATH_VIEW;
  const xs = scene.points.map((p) => p.x);
  const ys = scene.points.map((p) => p.y);
  const [minX, minY] = [Math.min(...xs), Math.min(...ys)];
  const w = Math.max(...xs) - minX;
  const h = Math.max(...ys) - minY;
  const scale = Math.min(MAX_SCALE, boxW / Math.max(w, 1), boxH / Math.max(h, 1));
  const ox = (width - w * scale) / 2;
  const height = Math.round(h * scale + 2 * margin);
  const at = new Map(
    scene.points.map((p) => [p.label, [ox + (p.x - minX) * scale, margin + (p.y - minY) * scale]]),
  );
  const pos = (l: string) => at.get(l) as [number, number];
  const sides: Seg[] = scene.paths.flatMap((path) =>
    path.slice(1).map((to, i): Seg => [...pos(path[i] as string), ...pos(to)]),
  );
  if (sides.some(([a, b, c, d]) => Math.hypot(c - a, d - b) < minSidePx)) return null;
  const dots = scene.points.map((p) => ({
    label: p.label,
    x: pos(p.label)[0],
    y: pos(p.label)[1],
  }));
  const placed: LabelBox[] = [];
  const fits = (b: LabelBox) =>
    b.x - b.w / 2 >= 2 &&
    b.x + b.w / 2 <= width - 2 &&
    b.y - b.h / 2 >= 2 &&
    b.y + b.h / 2 <= height - 2 &&
    !sides.some((s) => segHitsBox(s, b)) &&
    !dots.some((d) => boxesOverlap(b, { text: '', x: d.x, y: d.y, w: 8, h: 8 })) &&
    !placed.some((o) => boxesOverlap(b, o));
  const place = (text: string, candidates: readonly (readonly [number, number])[]) => {
    const w = labelWidth(text);
    const found = candidates.map(([x, y]) => ({ text, x, y, w, h: LABEL_H })).find((b) => fits(b));
    if (found) placed.push(found);
    return found !== undefined;
  };
  const cx = dots.reduce((a, d) => a + d.x, 0) / dots.length;
  const cy = dots.reduce((a, d) => a + d.y, 0) / dots.length;
  for (const d of dots) {
    const [px, py] = outward(scene, d.label, pos, [cx, cy]);
    const pref = Math.atan2(py, px);
    const angles = Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).sort(
      (a, b) => angleGap(a, pref) - angleGap(b, pref),
    );
    const ring = (r: number) =>
      angles.map((a) => [d.x + r * Math.cos(a), d.y + r * Math.sin(a)] as const);
    if (!place(d.label, [...ring(16), ...ring(22)])) return null;
  }
  for (const s of scene.sideLabels) {
    const [ax, ay] = pos(s.from);
    const [bx, by] = pos(s.to);
    const len = Math.hypot(bx - ax, by - ay);
    let [nx, ny] = [-(by - ay) / len, (bx - ax) / len];
    if (nx * ((ax + bx) / 2 - cx) + ny * ((ay + by) / 2 - cy) < 0) [nx, ny] = [-nx, -ny];
    const text = `${s.value} ${s.unit}`;
    // Just clear of the side: the half-box measured along the side's normal, plus padding.
    const clear = (Math.abs(nx) * labelWidth(text)) / 2 + (Math.abs(ny) * LABEL_H) / 2 + PAD + 2;
    const candidates: [number, number][] = [];
    for (const t of [0.5, 0.38, 0.62])
      for (const sign of [1, -1])
        for (const off of [clear, clear + 6, clear + 12])
          candidates.push([
            ax + t * (bx - ax) + sign * off * nx,
            ay + t * (by - ay) + sign * off * ny,
          ]);
    if (!place(text, candidates)) return null;
  }
  return { width, height, dots, sides, labels: placed };
}

const angleGap = (a: number, b: number) => {
  const d = Math.abs(a - b) % (2 * Math.PI);
  return Math.min(d, 2 * Math.PI - d);
};

/** Preferred letter direction: away from the point's sides, else away from the picture centre. */
function outward(
  scene: PointPath,
  label: string,
  pos: (l: string) => [number, number],
  centre: readonly [number, number],
): [number, number] {
  const [x, y] = pos(label);
  let dx = 0;
  let dy = 0;
  for (const path of scene.paths) {
    const i = path.indexOf(label);
    if (i < 0) continue;
    for (const n of [path[i - 1], path[i + 1]]) {
      if (n === undefined) continue;
      const [qx, qy] = pos(n);
      const l = Math.hypot(qx - x, qy - y);
      dx -= (qx - x) / l;
      dy -= (qy - y) / l;
    }
  }
  if (Math.hypot(dx, dy) > 0.2) return [dx, dy];
  const fx = x - centre[0];
  const fy = y - centre[1];
  return Math.hypot(fx, fy) > 1 ? [fx, fy] : [1, -1];
}
