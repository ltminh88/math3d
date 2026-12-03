// Shared builders of the polyline items (Math plan Phase 10): side lengths, drawn paths, the
// `point-path` scene and the redraw loop that keeps only scenes the layout can label cleanly.
import { type Rng, randInt } from '../learning/seeded-rng';
import type { GeoScene, PathSideLabel } from './geo-scene-types';
import { scene } from './geometry-distractors';
import { layoutPointPath } from './point-path-layout';
import { drawPolyline, type Vec } from './point-path-templates';

export const POLYLINE_ID = 'geo-polyline-length';

/** Vertex letters (Vietnamese textbooks skip F; MNPQRS is the other usual set). */
export const LETTER_SETS = [
  ['A', 'B', 'C', 'D', 'E', 'G'],
  ['M', 'N', 'P', 'Q', 'R', 'S'],
] as const;

export interface Drawn {
  readonly letters: readonly string[];
  readonly vs: readonly Vec[];
}

export const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** Running totals, the intermediate numbers of adding the sides one by one. */
export const partialSums = (xs: readonly number[]) => xs.map((_, i) => sum(xs.slice(0, i + 1)));

/** Sides inside [lo, 2·lo + 1] ∩ [2, 15] cm, so no side dwarfs another on the picture. */
export function cmLengths(rng: Rng, count: number, maxLo = 7): number[] {
  const lo = randInt(rng, 2, maxLo);
  const hi = Math.min(15, 2 * lo + 1);
  return Array.from({ length: count }, () => randInt(rng, lo, hi));
}

export const labelsOf = (d: Drawn, values: readonly number[], units: readonly ('cm' | 'mm')[]) =>
  values.map(
    (value, i): PathSideLabel => ({
      from: d.letters[i] as string,
      to: d.letters[i + 1] as string,
      value,
      unit: units[i] ?? 'cm',
    }),
  );

export function pathScene(paths: readonly Drawn[], sideLabels: readonly PathSideLabel[]): GeoScene {
  const points = paths.flatMap((d) =>
    d.vs.map((v, i) => ({ label: d.letters[i] as string, x: v[0], y: v[1] })),
  );
  return scene({ kind: 'point-path', points, paths: paths.map((d) => d.letters), sideLabels });
}

/** Redraws until the drawn scene lays out cleanly (deterministic per rng). */
export function fitScene<T>(
  build: () => (T & { scene: GeoScene }) | null,
): T & { scene: GeoScene } {
  for (;;) {
    const out = build();
    if (out && out.scene.kind === 'point-path' && layoutPointPath(out.scene)) return out;
  }
}

export function onePath(
  rng: Rng,
  lengths: readonly number[],
  letters: readonly string[],
): Drawn | null {
  const vs = drawPolyline(rng, lengths);
  return vs ? { letters: letters.slice(0, lengths.length + 1), vs } : null;
}
