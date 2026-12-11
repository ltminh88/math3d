// Laying the planting plot out from the model: every mound, stem, flower head and
// row stake instance written from the grid plus the view state (focus, row
// highlight, planting-hint pulse, plant growth), and the pick proxies parked on
// their cells. The view owns that state; this only draws it.
import type { Mesh } from 'three';
import { FIELD_COLORS as C, commitInstances, setInstance } from './field-materials';
import { type GridCell, isPlanted, type PlantingGrid } from './planting-grid';
import { CELL, type createPlotMeshes, MAX_CELLS, MAX_ROWS } from './planting-grid-meshes';
import { cellId, rowId } from './planting-grid-view-ids';

/** Cell centres in plot space, and the row stakes just left of the plot. */
export const cellX = (grid: PlantingGrid, col: number) => (col - (grid.cols - 1) / 2) * CELL;
export const cellZ = (grid: PlantingGrid, row: number) => (row - (grid.rows - 1) / 2) * CELL;
export const stakeX = (grid: PlantingGrid) => -(grid.cols / 2) * CELL - 0.55;

export interface PlotLayoutState {
  grid: PlantingGrid;
  focus: GridCell | null;
  highlight: boolean;
  plantHint: boolean;
  /** Clock for the planting-hint pulse; only advances while the hint is on. */
  pulseT: number;
  growth: Float32Array;
}

export function layoutPlot(
  meshes: ReturnType<typeof createPlotMeshes>,
  proxies: ReadonlyMap<string, Mesh>,
  proxy: (id: string) => Mesh,
  reducedMotion: boolean,
  state: PlotLayoutState,
): void {
  const { base, mounds, stems, heads, stakes, tips, basket } = meshes;
  const { grid, focus, highlight, plantHint, pulseT, growth } = state;
  const x = (col: number) => cellX(grid, col);
  const z = (row: number) => cellZ(grid, row);
  base.scale.set(grid.cols * CELL + 0.5, 1, grid.rows * CELL + 0.5);
  basket.position.set(stakeX(grid) - 0.3, 0, (grid.rows / 2) * CELL + 0.9);
  for (const m of proxies.values()) m.position.set(0, -50, 0);
  for (let i = 0; i < MAX_CELLS; i++) {
    const row = Math.floor(i / grid.cols);
    const col = i % grid.cols;
    if (i >= grid.rows * grid.cols) {
      for (const m of [mounds, stems, heads]) setInstance(m, i, { x: 0, y: -5, z: 0, sx: 0 });
      continue;
    }
    const focused = focus?.row === row && focus.col === col;
    const planted = isPlanted(grid, row, col);
    // Priority: focused > planted > hint > row-highlight. The hint colours every
    // still-empty mound soft sky blue and breathes its scale 1 → 1.1; with reduced
    // motion the colour stays but the scale never moves.
    const hinted = plantHint && !planted;
    const soil = planted
      ? C.soilDark
      : hinted
        ? C.plantHint
        : highlight
          ? row % 2
            ? C.rowB
            : C.rowA
          : C.soil;
    const pulse = hinted && !reducedMotion ? 1 + 0.05 * (1 + Math.sin(pulseT * 4)) : 1;
    const s = focused ? 1.2 : pulse;
    setInstance(
      mounds,
      i,
      { x: x(col), y: 0.22, z: z(row), sx: s, sy: 1, sz: s },
      focused ? C.focus : soil,
    );
    const g = planted ? (growth[i] ?? 0) : 0;
    setInstance(stems, i, { x: x(col), y: 0.3 + 0.21 * g, z: z(row), sx: g || 0.0001 });
    const flower = C.flowers[(row + col) % 3] ?? C.lantern;
    setInstance(heads, i, { x: x(col), y: 0.3 + 0.5 * g, z: z(row), sx: g || 0.0001 }, flower);
    proxy(cellId(row, col)).position.set(x(col), 0.3, z(row));
  }
  for (let r = 0; r < MAX_ROWS; r++) {
    const shown = r < grid.rows;
    const pose = { x: stakeX(grid), y: shown ? 0.45 : -5, z: shown ? z(r) : 0, sx: shown ? 1 : 0 };
    setInstance(stakes, r, pose);
    setInstance(tips, r, { ...pose, y: shown ? 0.95 : -5 });
    if (shown) proxy(rowId(r)).position.set(stakeX(grid), 0.45, z(r));
  }
  for (const m of [mounds, stems, heads, stakes, tips]) commitInstances(m);
}
