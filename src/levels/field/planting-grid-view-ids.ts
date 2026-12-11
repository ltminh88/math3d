// Pick ids of the planting plot: one per cell, one per row stake. The view, its
// layout, the planting input and the test hook all name cells and rows this way.
export const cellId = (row: number, col: number): string => `cell:${row}:${col}`;
export const rowId = (row: number): string => `row:${row}`;
