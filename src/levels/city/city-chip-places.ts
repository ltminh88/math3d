// Where the chips of the city stand on the screen (pure): each hangs on its 3D point, and where the
// scene is small, neighbours step aside instead of lying on each other.
export interface CityLabel {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly text: string;
  /** Extra class (`city-chip--house`, `--parcel`, `--floor`, `--band-a`, `--band-b`). */
  readonly kind: 'house' | 'parcel' | 'floor' | 'band-a' | 'band-b';
  /** Data attribute for the e2e specs (house index, parcel index, floor). */
  readonly id?: string;
  /** Where the chip stands from its point; over it unless told otherwise. */
  readonly side?: 'over' | 'under' | 'right';
  /** The chip ends left of this x, or starts right of it (world units, at the chip's y and z). */
  readonly endsAt?: number;
  readonly startsAt?: number;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

/** A point on the canvas, CSS px from its top left corner. */
export interface Spot {
  readonly x: number;
  readonly y: number;
}

/** Air between two chips next to each other (CSS px). */
const GAP = 2;

const besidePoint = ({ side }: CityLabel, { x, y }: Spot, { width, height }: Size): Spot => {
  if (side === 'right') return { x, y: y - height / 2 };
  return { x: x - width / 2, y: side === 'under' ? y : y - height };
};

/** How many chips of a row or column one of them reaches over, itself included. */
function reach(spots: readonly Spot[], sizes: readonly Size[], along: 'x' | 'y'): number {
  const [across, length, thickness] =
    along === 'x' ? (['y', 'width', 'height'] as const) : (['x', 'height', 'width'] as const);
  let most = 1;
  for (let i = 1; i < spots.length; i++) {
    const [a, b, size] = [spots[i - 1], spots[i], sizes[i]];
    if (!a || !b || !size) continue;
    // A parcel on its way to a door is no longer in the row.
    if (Math.abs(a[across] - b[across]) >= size[thickness]) continue;
    most = Math.max(
      most,
      Math.ceil((size[length] + GAP) / Math.max(1, Math.abs(a[along] - b[along]))),
    );
  }
  return most;
}

/** The top left corner of every chip on the canvas. */
export function placeChips(
  labels: readonly CityLabel[],
  sizes: readonly Size[],
  onScreen: (point: Pick<CityLabel, 'x' | 'y' | 'z'>) => Spot,
): Spot[] {
  const spots = labels.map((label, i): Spot => {
    const size = sizes[i] ?? { width: 0, height: 0 };
    const { x, y } = besidePoint(label, onScreen(label), size);
    if (label.endsAt !== undefined)
      return {
        x: Math.min(x, onScreen({ ...label, x: label.endsAt }).x - GAP / 2 - size.width),
        y,
      };
    if (label.startsAt !== undefined)
      return { x: Math.max(x, onScreen({ ...label, x: label.startsAt }).x + GAP / 2), y };
    return { x, y };
  });
  // Totals too close above each other take turns in columns, sums of parcels in rows.
  for (const [kind, along] of [
    ['floor', 'y'],
    ['parcel', 'x'],
  ] as const) {
    const row = labels.flatMap((label, i) => (label.kind === kind ? [i] : []));
    const rowSizes = row.map((i) => sizes[i] ?? { width: 0, height: 0 });
    const turns = reach(
      row.map((i) => spots[i] as Spot),
      rowSizes,
      along,
    );
    const right = along === 'y' ? Math.max(0, ...rowSizes.map(({ width }) => width)) + GAP : 0;
    const up = along === 'x' ? Math.max(0, ...rowSizes.map(({ height }) => height)) + GAP : 0;
    row.forEach((i, n) => {
      const { x, y } = spots[i] as Spot;
      spots[i] = { x: x + (n % turns) * right, y: y - (n % turns) * up };
    });
  }
  return spots;
}
