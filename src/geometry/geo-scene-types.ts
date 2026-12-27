// Geometry and measurement items: a ReasoningItem plus a scene descriptor that levels 06/07 draw.
// Scenes are plain data (grid units, centimetres, grams...), never three.js objects, so tests run
// in node. Every number a child reads in a scene (side labels, ruler, weights, °C) is <= 100.
import type { Rng } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import type { ReasoningItem } from '../reasoning/reasoning-types';

/** Unit of the final answer (`cm2` = cm², `degC` = °C). */
export type Unit = 'cm' | 'cm2' | 'mm' | 'm' | 'g' | 'kg' | 'ml' | 'l' | 'degC';

export type Point = readonly [x: number, y: number];

/** A letter label shown next to a figure (A, B, ...) that options refer to. */
export interface Labeled {
  readonly label: string;
}

export type SceneBody =
  /** Segment AB of `length` cm; points sit at `at` cm from A. */
  | {
      readonly kind: 'segment';
      readonly length: number;
      readonly points: readonly (Labeled & { at: number })[];
    }
  /** Circle; `angleDeg` null is the centre. `segments` join point labels. `square` (Math P11)
   * draws the square the circle fits in, its corner letters from the top left, clockwise. */
  | {
      readonly kind: 'circle';
      readonly radius: number;
      readonly points: readonly (Labeled & { angleDeg: number | null })[];
      readonly segments: readonly (readonly [string, string])[];
      readonly square?: readonly string[];
    }
  /** `count` equal circles in a row, touching; `radius` labelled on the first. */
  | { readonly kind: 'circle-row'; readonly radius: number; readonly count: number }
  /** Angles to judge; `rotationDeg` turns the whole angle (0 = one arm horizontal). */
  | {
      readonly kind: 'angles';
      readonly angles: readonly (Labeled & { degrees: number; rotationDeg: number })[];
    }
  /** Polygons on a grid (vertices in grid units, drawn turned by `rotationDeg`). */
  | { readonly kind: 'shapes'; readonly shapes: readonly ShapeFigure[] }
  /** Outline split by segments [x1, y1, x2, y2] (grid units); count `ask` shapes in it. */
  | {
      readonly kind: 'figure';
      readonly ask: 'rectangle' | 'triangle';
      readonly segments: readonly (readonly [number, number, number, number])[];
    }
  /** Solids by edge lengths in cm (a cylinder: diameter, height; a sphere: diameter). */
  | {
      readonly kind: 'solids';
      readonly solids: readonly (Labeled & { dims: readonly number[]; solid?: SolidKind })[];
    }
  /** Ruler 0..`maxCm` with mm ticks; an object lies from `fromMm` to `toMm`. `showMmLabels`
   * numbers every mm tick 1-9 inside its centimetre (boost 2B, cm + mm reading). */
  | {
      readonly kind: 'ruler';
      readonly maxCm: number;
      readonly fromMm: number;
      readonly toMm: number;
      readonly showMmLabels?: boolean;
    }
  /** Balance: `count` × item on the left, gram weights on the right, level.
   * `platform` (R254) is a flat platform scale for kg estimates: the object
   * sits on a base, no beam, pans or weights — a beam balance cannot weigh
   * a 5 kg watermelon. `dial` gives that platform a face from 0 to `max` kg
   * whose needle stands at `kg`, for a child to read. `pair` (scene-as-told.ts): the two
   * things on the pan are different ones. */
  | {
      readonly kind: 'balance';
      readonly item: string;
      readonly count: number;
      readonly weights: readonly number[];
      readonly platform?: boolean;
      readonly dial?: { readonly kg: number; readonly max: number };
      readonly pair?: boolean;
    }
  /** Jug of `capacity` ml split in `marks` equal marks; water up to `level` marks.
   * `hideCapacity` (R254) draws the vessel without its capacity label, for
   * litre estimates: a labelled 1 000 ml jug next to a 5–10 l bucket is the
   * wrong instrument. */
  | {
      readonly kind: 'jug';
      readonly capacity: number;
      readonly marks: number;
      readonly level: number;
      readonly hideCapacity?: boolean;
    }
  /** Thermometers with a tick every `minorStep` degrees. The scale runs
   * 0–`max` °C; `max` defaults to 50. Only an estimate tube uses 100,
   * so a boiling-water answer fits it (R258) — a 100 °C scale on a
   * reading tube shrinks 1 °C ticks to ~2 px and makes it unreadable
   * (R262). */
  | {
      readonly kind: 'thermometers';
      readonly minorStep: number;
      readonly max?: number;
      readonly readings: readonly (Labeled & { value: number })[];
    }
  /** Polygon with labelled sides (cm; drawn lengths follow the numbers); `hidden` sides show "?". */
  | {
      readonly kind: 'side-polygon';
      readonly sides: readonly number[];
      readonly hidden: readonly number[];
    }
  /** Rectangle (square when equal); optional corner square cut, gate, wall side (unit `unit`).
   * `paper` and `path` (scene-as-told.ts): a sheet of that colour; the gate is only a path. */
  | {
      readonly kind: 'rect';
      readonly width: number;
      readonly height: number;
      readonly unit: 'cm' | 'm';
      readonly showWidth: boolean;
      readonly showHeight: boolean;
      readonly cut?: number;
      readonly gate?: number;
      readonly wall?: boolean;
      readonly paper?: 'red';
      readonly path?: boolean;
    }
  /** Shapes made of 1 cm² cells (grid units); each group is drawn in its own grid. */
  | {
      readonly kind: 'cells';
      readonly groups: readonly (Labeled & { cells: readonly Point[] })[];
    }
  /** Labelled points (x right, y down, any unit: drawn to scale), optional paths through
   * them (polylines) and side lengths shown on the picture (Math plan Phase 10). */
  | {
      readonly kind: 'point-path';
      readonly points: readonly (Labeled & { x: number; y: number })[];
      readonly paths: readonly (readonly string[])[];
      readonly sideLabels: readonly PathSideLabel[];
    };

/** Math P11: `solid` is omitted for the legacy items (a cube or a box, told by its dims). */
export type SolidKind = 'cube' | 'box' | 'cylinder' | 'sphere';

/** One polygon of a `shapes` scene. Math P11 (all optional, omitted on legacy items): a letter
 * per vertex, extra labelled points and extra segments (a diagonal), in the same grid units. */
export interface ShapeFigure extends Labeled {
  readonly vertices: readonly Point[];
  readonly rotationDeg: number;
  readonly vertexLabels?: readonly string[];
  readonly marks?: readonly (Labeled & { at: Point })[];
  readonly chords?: readonly (readonly [Point, Point])[];
}

/** A side length written next to the side `from`–`to` of a point-path scene. */
export interface PathSideLabel {
  readonly from: string;
  readonly to: string;
  readonly value: number;
  readonly unit: 'cm' | 'mm';
}

export type SceneKind = SceneBody['kind'];

/** Layout hint for 06/07: one scene unit is drawn at least this many CSS px (phone + tablet). */
export type GeoScene = SceneBody & { readonly minUnitPx: number };

export interface GeoItem extends ReasoningItem {
  readonly scene: GeoScene;
  /** Unit of the final answer; null for counts and shape names. */
  readonly unit: Unit | null;
}

export type GeoGenerator = (rng: Rng, tier: SkillTier) => GeoItem;
