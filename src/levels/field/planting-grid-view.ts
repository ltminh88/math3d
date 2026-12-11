// 3D view of the planting grid: soil mounds, flowering plants (meadow flower look) and row stakes
// as instanced meshes, invisible finger-sized hit proxies per cell/stake for picking, and the
// quarter-turn animation of the plot. The model (planting-grid.ts) stays the source of truth.
import { BoxGeometry, type Group, Mesh, type Object3D, Vector3 } from 'three';
import type { DropZone } from '../../core/input/drop-zone';
import type { Pickable } from '../../core/input/raycast-picker';
import { EASE } from '../../core/tween-manager';
import type { MaterialCache } from './field-materials';
import { type GridCell, isPlanted, type PlantingGrid } from './planting-grid';
import { cellX, cellZ, layoutPlot } from './planting-grid-layout';
import {
  CELL,
  createPlotGroups,
  createPlotMeshes,
  MAX_CELLS,
  MAX_ROWS,
} from './planting-grid-meshes';
import { cellId, rowId } from './planting-grid-view-ids';

export { CELL, cellId, MAX_ROWS, rowId };

const ROTATE_SECONDS = 0.7;

export interface GridView {
  readonly group: Group;
  /** Seedling basket at the plot's front-left corner (drag source). */
  readonly basket: Group;
  show(grid: PlantingGrid): void;
  setFocus(cell: GridCell | null): void;
  setRowHighlight(on: boolean): void;
  /** Empty soil cells pulse gently until the first planting (R151); no-op when off. */
  setPlantHint(on: boolean): void;
  /** Quarter turn of the plot; resolves when done (the caller then shows the rotated model). */
  rotate(): Promise<void>;
  /** Ends a running turn at once (plot back to rest) and resolves its promise. */
  stopTurn(): void;
  readonly animating: boolean;
  /** Unplanted cells + rows that still have room (pointer targets). */
  targets(): { pickables: Pickable[]; zones: DropZone[] };
  /** World position of a cell, a row stake, or the plot's front edge (`front`). */
  worldOf(id: string): Vector3 | null;
  update(dt: number): void;
}

export function createGridView(mat: MaterialCache, reducedMotion: boolean): GridView {
  const { group, plot } = createPlotGroups();
  const meshes = createPlotMeshes(mat);
  const { base, mounds, stems, heads, stakes, tips, basket } = meshes;
  plot.add(base, mounds, stems, heads, stakes, tips);
  group.add(basket);
  const proxyGeometry = new BoxGeometry(CELL, 0.5, CELL);
  const proxies = new Map<string, Mesh>();
  const proxy = (id: string): Mesh => {
    let m = proxies.get(id);
    if (!m) {
      m = new Mesh(proxyGeometry, base.material);
      m.visible = false;
      plot.add(m);
      proxies.set(id, m);
    }
    return m;
  };
  let grid: PlantingGrid = { rows: 1, cols: 1, planted: [false] };
  let focus: GridCell | null = null;
  let highlight = false;
  let plantHint = false;
  /** Clock for the planting-hint pulse; only advances while the hint is on. */
  let pulseT = 0;
  const growth = new Float32Array(MAX_CELLS);
  let turn: { t: number; resolve: () => void } | null = null;

  const x = (col: number) => cellX(grid, col);
  const z = (row: number) => cellZ(grid, row);

  const layout = (): void =>
    layoutPlot(meshes, proxies, proxy, reducedMotion, {
      grid,
      focus,
      highlight,
      plantHint,
      pulseT,
      growth,
    });

  return {
    group,
    basket,
    show(next) {
      const fresh = next.rows !== grid.rows || next.cols !== grid.cols;
      for (let i = 0; i < next.planted.length; i++) {
        if (!next.planted[i]) growth[i] = 0;
        else if (fresh || reducedMotion) growth[i] = 1;
      }
      grid = next;
      layout();
    },
    setFocus(cell) {
      focus = cell;
      layout();
    },
    setRowHighlight(on) {
      highlight = on;
      layout();
    },
    setPlantHint(on) {
      plantHint = on;
      layout();
    },
    rotate() {
      if (turn || reducedMotion) return Promise.resolve();
      return new Promise<void>((resolve) => {
        turn = { t: 0, resolve };
      });
    },
    stopTurn() {
      const done = turn?.resolve;
      turn = null;
      plot.rotation.y = 0;
      done?.();
    },
    get animating() {
      return turn !== null;
    },
    targets() {
      const pickables: Pickable[] = [];
      const zones: DropZone[] = [];
      const take = (id: string, object: Object3D) => pickables.push({ id, object });
      for (let row = 0; row < grid.rows; row++) {
        let room = false;
        for (let col = 0; col < grid.cols; col++) {
          if (isPlanted(grid, row, col)) continue;
          room = true;
          const id = cellId(row, col);
          take(id, proxy(id));
          const center = { x: x(col), z: z(row) };
          const shape = { kind: 'box', halfWidth: CELL / 2, halfDepth: CELL / 2 } as const;
          zones.push({ id, center, shape, accepts: () => true });
        }
        if (room) take(rowId(row), proxy(rowId(row)));
      }
      return { pickables, zones };
    },
    worldOf(id) {
      if (id === 'front')
        return plot.localToWorld(new Vector3(0, 0.2, (grid.rows / 2) * CELL + 0.9));
      const m = proxies.get(id);
      return m && m.position.y > -10 ? m.getWorldPosition(new Vector3()) : null;
    },
    update(dt) {
      let grew = false;
      for (let i = 0; i < grid.planted.length; i++) {
        const g = growth[i] ?? 0;
        if (!grid.planted[i] || g >= 1) continue;
        growth[i] = Math.min(1, g + dt * 4);
        grew = true;
      }
      if (grew) layout();
      if (plantHint && !reducedMotion) {
        pulseT += dt;
        layout();
      }
      if (!turn) return;
      turn.t = Math.min(1, turn.t + dt / ROTATE_SECONDS);
      plot.rotation.y = -(Math.PI / 2) * EASE.easeInOutQuad(turn.t);
      if (turn.t < 1) return;
      const done = turn.resolve;
      turn = null;
      plot.rotation.y = 0;
      done();
    },
  };
}
