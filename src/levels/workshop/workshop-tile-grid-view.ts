// Tiling board (diện tích): each shape is a grid of square buttons (>= 44 px) inside its frame;
// a tap lays or lifts a 1 cm² tile and "Đặt một hàng" fills the next row. The tiles placed are
// reported (for the 3D tile board), never counted for the child. Bigger floors use the formula
// view (workshop-area-formula-view.ts).
import type { GeoScene, Point } from '../../geometry/geo-scene-types';
import type { WorkshopStrings } from './workshop-strings';
import { WorkshopTileGrid } from './workshop-tile-grid';
import { createTilePicture, type TilePicture } from './workshop-tile-picture';

/** More columns than this need the whole width of a phone held upright. */
const WIDE_BOARD = 9;

export interface TileGridView {
  readonly element: HTMLElement;
  readonly grids: readonly WorkshopTileGrid[];
  placeRow(): void;
  placed(): number;
}

export interface TileFrame {
  readonly x0: number;
  readonly y0: number;
  readonly w: number;
  readonly h: number;
}

/** The part of the grid the shape occupies: empty outer rows and columns are
 * not drawn, so a small shape on a big board stays small. Cell coordinates
 * keep the shape's own origin, so tiling addresses the same cells. */
export function tileFrame(cells: readonly Point[]): TileFrame {
  const xs = cells.map(([x]) => x);
  const ys = cells.map(([, y]) => y);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  return { x0, y0, w: Math.max(...xs) - x0 + 1, h: Math.max(...ys) - y0 + 1 };
}

export function createTileGridView(
  scene: GeoScene,
  targets: readonly Point[][],
  ws: WorkshopStrings,
  onChange: (grids: readonly WorkshopTileGrid[]) => void,
): TileGridView {
  const element = document.createElement('div');
  element.className = targets.length > 1 ? 'workshop-tiles workshop-tiles--pair' : 'workshop-tiles';
  const grids = targets.map((cells) => new WorkshopTileGrid(cells));
  const buttons: HTMLButtonElement[][] = [];
  const pictures: TilePicture[] = [];
  const frames = targets.map(tileFrame);
  const rows = Math.max(...frames.map(({ h }) => h));
  // Pictures side by side in columns as wide as their shapes: one square is as large in both.
  element.style.setProperty('--shapes', frames.map(({ w }) => `minmax(0, ${w}fr)`).join(' '));
  element.style.setProperty('--rows', String(rows));
  const columns = frames.reduce((n, { w }) => n + w, 0);
  element.style.setProperty('--columns', String(columns));
  element.classList.toggle('workshop-tiles--wide', columns > WIDE_BOARD);

  const render = (): void => {
    grids.forEach((grid, g) => {
      for (const b of buttons[g] ?? []) {
        const on = grid.has(Number(b.dataset.x), Number(b.dataset.y));
        b.classList.toggle('tiled', on);
        b.setAttribute('aria-pressed', String(on));
      }
      pictures[g]?.show(grid);
    });
    rowButton.disabled = grids.every((g) => g.full);
    element.dataset.placed = String(grids.reduce((n, g) => n + g.placed, 0));
    onChange(grids);
  };

  grids.forEach((grid, g) => {
    const frame = frames[g] as TileFrame;
    const { x0, y0, w, h } = frame;
    const toggle = (x: number, y: number): void => {
      grid.toggle(x, y);
      render();
    };
    const box = document.createElement('div');
    box.className = 'workshop-grid';
    box.style.setProperty('--cols', String(w));
    box.setAttribute('role', 'group');
    const name =
      scene.kind === 'cells' && scene.groups.length > 1
        ? ws('shape', { l: scene.groups[g]?.label ?? '' })
        : ws('board');
    box.setAttribute('aria-label', name);
    const own: HTMLButtonElement[] = [];
    for (let y = y0; y < y0 + h; y++)
      for (let x = x0; x < x0 + w; x++) {
        if (!grid.cells.some(([cx, cy]) => cx === x && cy === y)) {
          box.append(Object.assign(document.createElement('span'), { className: 'ws-empty' }));
          continue;
        }
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ws-cell';
        Object.assign(b.dataset, { x: String(x), y: String(y) });
        b.setAttribute('aria-label', ws('cell', { r: y - y0 + 1, c: x - x0 + 1 }));
        b.addEventListener('click', () => toggle(x, y));
        own.push(b);
        box.append(b);
      }
    buttons.push(own);
    const shape = document.createElement('div');
    shape.className = 'workshop-tiles__shape';
    if (grids.length > 1) {
      const title = document.createElement('p');
      title.className = 'workshop-grid__title';
      title.textContent = name;
      shape.append(title);
    }
    const picture = createTilePicture(grid.cells, frame, rows, name, toggle);
    pictures.push(picture);
    shape.append(box, picture.element);
    element.append(shape);
  });

  const rowButton = document.createElement('button');
  rowButton.type = 'button';
  rowButton.className = 'secondary workshop-place-row';
  rowButton.textContent = ws('placeRow');
  const view: TileGridView = {
    element,
    grids,
    placeRow() {
      const grid = grids.find((g) => !g.full);
      if (grid && grid.placeRow().length > 0) render();
    },
    placed: () => grids.reduce((n, g) => n + g.placed, 0),
  };
  rowButton.addEventListener('click', () => view.placeRow());
  const unit = document.createElement('p');
  unit.className = 'workshop-unit';
  unit.textContent = ws('tileUnit');
  const tools = document.createElement('div');
  tools.className = 'workshop-tiles__tools';
  tools.append(unit, rowButton);
  element.append(tools);
  render();
  return view;
}
