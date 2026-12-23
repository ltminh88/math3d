// The tiling board as a picture, for a phone held sideways: a screen that low has no room for
// squares a finger can hit one by one (44 px), so the board shrinks to what the question leaves. A
// tap still lays or lifts the tile it falls on, and "Đặt một hàng" fills a row. The board of
// buttons and this picture are both built; workshop-phone-landscape.css says which one shows.
import type { Point } from '../../geometry/geo-scene-types';
import { svgEl } from './workshop-shape-svg';
import type { WorkshopTileGrid } from './workshop-tile-grid';
import type { TileFrame } from './workshop-tile-grid-view';

/** A tile and the gap to the next one, in the proportions of the board of buttons. */
const PITCH = 47;
const FACE = { inset: 2.5, size: 42, rx: 6 };

export interface TilePicture {
  readonly element: SVGSVGElement;
  show(grid: WorkshopTileGrid): void;
}

const at = ([x, y]: Point, { x0, y0 }: TileFrame, inset: number, size: number) => ({
  x: (x - x0) * PITCH + inset,
  y: (y - y0) * PITCH + inset,
  width: size,
  height: size,
});

/** `rows` is the height of the tallest shape on the board: pictures of one height share a scale. */
export function createTilePicture(
  cells: readonly Point[],
  frame: TileFrame,
  rows: number,
  label: string,
  onTap: (x: number, y: number) => void,
): TilePicture {
  const element = svgEl('svg', {
    viewBox: `0 0 ${frame.w * PITCH} ${rows * PITCH}`,
    preserveAspectRatio: 'xMidYMin',
    class: 'workshop-tile-picture',
    role: 'img',
    'aria-label': label,
  });
  const tiles = cells.map((cell) => {
    const [x, y] = cell;
    const tile = svgEl('g', { class: 'ws-tile' });
    Object.assign(tile.dataset, { x: String(x), y: String(y) });
    // The face stops short of the next tile; a finger between two still hits one.
    tile.append(
      svgEl('rect', { ...at(cell, frame, 0, PITCH), class: 'ws-tile__reach' }),
      svgEl('rect', { ...at(cell, frame, FACE.inset, FACE.size), rx: FACE.rx }),
    );
    return { x, y, tile };
  });
  element.append(...tiles.map(({ tile }) => tile));
  element.addEventListener('click', (event) => {
    const hit = (event.target as Element).closest<SVGElement>('.ws-tile');
    if (hit) onTap(Number(hit.dataset.x), Number(hit.dataset.y));
  });
  return {
    element,
    show(grid) {
      for (const { x, y, tile } of tiles) tile.classList.toggle('tiled', grid.has(x, y));
    },
  };
}
