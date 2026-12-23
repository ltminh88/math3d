// The panel tells the child to tap a stake to plant its whole row. A stake stands within a finger's
// slip of the first cells, so a tap on it that slips must still do that, and not plant one cell.
// Played on the level's own camera, grid and targets.
import { describe, expect, it } from 'vitest';
import { InteractionController } from '../../core/input/interaction-controller';
import {
  clientToNdc,
  type PointerEventInfo,
  type PointerInput,
} from '../../core/input/pointer-input';
import { TypedEmitter } from '../../core/input/typed-emitter';
import { createMaterialCache } from './field-materials';
import { createPlantingInput } from './field-planting-input';
import { createFieldStage, plotBox } from './field-stage';
import { createGrid, type PlantingGrid, plantCell, plantRow } from './planting-grid';
import { CELL, cellId, createGridView, rowId } from './planting-grid-view';

/** A phone held upright, with VLM's line above the plot and the panel below it. */
const PHONE = { width: 412, height: 839, top: 130, bottom: 230, right: 0 };
const RECT = { left: 0, top: 0, width: PHONE.width, height: PHONE.height };
const ROW = 1;

function setup(rows: number, cols: number) {
  const stage = createFieldStage(true);
  const box = plotBox(Math.max(1.5, (cols * CELL) / 2), Math.max(1.5, (rows * CELL) / 2));
  stage.fit(PHONE, box, true);
  const view = createGridView(createMaterialCache(), true);
  stage.scene.add(view.group);
  const pointer = new TypedEmitter<PointerEventInfo>();
  const interaction = new InteractionController(
    { events: pointer } as unknown as PointerInput,
    stage.camera,
  );
  let grid = createGrid(rows, cols);
  const planting = createPlantingInput(interaction, view, view.basket, {
    plantCell: (row, col) => show(plantCell(grid, row, col)),
    plantRow: (row) => show(plantRow(grid, row)),
  });
  function show(next: PlantingGrid): void {
    grid = next;
    view.show(grid);
    planting.refresh();
    stage.scene.updateMatrixWorld(true);
  }
  show(grid);
  planting.enable();

  const send = (phase: PointerEventInfo['phase'], x: number, y: number) =>
    pointer.emit({
      phase,
      pointerId: 1,
      pointerType: 'touch',
      clientX: x,
      clientY: y,
      ndc: clientToNdc(x, y, RECT),
    });
  /** Finger down on a cell or stake, `steps` moves of (dx, dy) in all, then up. */
  const press = (id: string, dx: number, dy: number, steps = 4) => {
    const at = view.worldOf(id)?.project(stage.camera);
    if (!at) throw new Error(`${id} is not on the plot`);
    const x = ((at.x + 1) / 2) * RECT.width;
    const y = ((1 - at.y) / 2) * RECT.height;
    send('down', x, y);
    for (let i = 1; i <= steps; i++) send('move', x + (dx * i) / steps, y + (dy * i) / steps);
    send('up', x + dx, y + dy);
  };
  const row = (index: number) => grid.planted.slice(index * cols, (index + 1) * cols);
  return { press, row };
}

const ALL_WAYS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

describe('a tap on a row stake that slips', () => {
  // The widest and the narrowest plots of tables 3 and 4: cells of about 31 and 70 px on a phone.
  it.each([
    [3, 10],
    [3, 5],
    [2, 3],
  ])('plants the whole row of a %i x %i plot', (rows, cols) => {
    for (const px of [12, 20, 32]) {
      for (const [ux, uy] of ALL_WAYS) {
        for (const steps of [1, 4]) {
          const { press, row } = setup(rows, cols);
          press(rowId(ROW), ux * px, uy * px, steps);
          const slip = `${ux * px}, ${uy * px} in ${steps} moves`;
          expect({ slip, row: row(ROW) }).toEqual({ slip, row: Array(cols).fill(true) });
        }
      }
    }
  });
});

describe('what a drag plants stays the same', () => {
  it('a drag that starts at a stake plants the cells it passes, not the row', () => {
    const { press, row } = setup(3, 10);
    press(rowId(ROW), 80, 0, 8);
    expect(row(ROW).slice(0, 2)).toEqual([true, true]);
    expect(row(ROW)).toContain(false);
  });

  it('a slip on a cell plants that cell and leaves the rest of its row to the child', () => {
    const { press, row } = setup(3, 10);
    press(cellId(ROW, 4), 12, 0);
    expect(row(ROW)[4]).toBe(true);
    expect(row(ROW)).toContain(false);
  });
});
