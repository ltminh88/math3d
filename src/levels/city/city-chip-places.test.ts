// The numbers, sums and totals of the city hang on points of the scene. On a small screen those
// points move together while the chips keep their size, so neighbours have to step aside.
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { CityBuildingView } from './city-building-view';
import { buildingFrame, CityCamera, type FreeArea, STREET_FRAME } from './city-camera';
import { type CityLabel, placeChips, type Size, type Spot } from './city-chip-places';
import {
  buildingHeight,
  buildingWidth,
  MAX_FLOORS,
  MAX_WINDOWS_PER_FLOOR,
  PARCEL_Z,
  parcelSlots,
} from './city-layout';

const label = (over: Partial<CityLabel>): CityLabel => ({
  x: 0,
  y: 0,
  z: 0,
  text: '54',
  kind: 'house',
  ...over,
});
/** World units are pixels here, with y pointing up. */
const flat = ({ x, y }: Pick<CityLabel, 'x' | 'y'>): Spot => ({ x, y: -y });
const SIZE: Size = { width: 40, height: 20 };

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
const boxes = (spots: readonly Spot[], sizes: readonly Size[]): Box[] =>
  spots.map(({ x, y }, i) => {
    const { width, height } = sizes[i] as Size;
    return { left: x, top: y, right: x + width, bottom: y + height };
  });
const touch = (a: Box, b: Box): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const pairsOnEachOther = (all: readonly Box[]): string[] =>
  all.flatMap((a, i) =>
    all.slice(i + 1).flatMap((b, n) => (touch(a, b) ? [`${i} on ${i + 1 + n}`] : [])),
  );

describe('where a chip stands from its point', () => {
  it('over it, under it, or right of it at the same height', () => {
    const at = { x: 100, y: -50 };
    const places = placeChips(
      [label(at), label({ ...at, side: 'under' }), label({ ...at, side: 'right' })],
      [SIZE, SIZE, SIZE],
      flat,
    );
    expect(places).toEqual([
      { x: 80, y: 30 },
      { x: 80, y: 50 },
      { x: 100, y: 40 },
    ]);
  });

  it('keeps the two parts of a floor on their own side of the line between them', () => {
    const narrow = [
      label({ kind: 'band-a', x: 90, side: 'under', endsAt: 100 }),
      label({ kind: 'band-b', x: 110, side: 'under', startsAt: 100 }),
    ];
    const [first, rest] = placeChips(narrow, [SIZE, SIZE], flat) as [Spot, Spot];
    expect(first.x + SIZE.width).toBeLessThan(100);
    expect(rest.x).toBeGreaterThan(100);
    // With room enough each stands under the middle of its own windows.
    const wide = [
      label({ kind: 'band-a', x: 50, side: 'under', endsAt: 100 }),
      label({ kind: 'band-b', x: 150, side: 'under', startsAt: 100 }),
    ];
    expect(placeChips(wide, [SIZE, SIZE], flat).map(({ x }) => x)).toEqual([30, 130]);
  });
});

describe('chips that would lie on each other', () => {
  const floors = (apart: number, count = 6) =>
    Array.from({ length: count }, (_, f) =>
      label({ kind: 'floor', x: 200, y: f * apart, side: 'right', id: `floor:${f}` }),
    );
  const parcels = (apart: number) =>
    [0, 1, 2].map((i) => label({ kind: 'parcel', x: i * apart, id: `parcel:${i}` }));
  const sizesOf = (all: readonly CityLabel[]) => all.map(() => SIZE);

  it('totals stand in one column where the floors are far enough apart', () => {
    const all = floors(24);
    expect(new Set(placeChips(all, sizesOf(all), flat).map(({ x }) => x)).size).toBe(1);
  });

  it('totals of low floors take turns in columns, each still at the height of its floor', () => {
    for (const [apart, columns] of [
      [21, 2],
      [12, 2],
      [8, 3],
    ] as const) {
      const all = floors(apart);
      const spots = placeChips(all, sizesOf(all), flat);
      expect(new Set(spots.map(({ x }) => x)).size, `${apart} px apart`).toBe(columns);
      expect(pairsOnEachOther(boxes(spots, sizesOf(all)))).toEqual([]);
      for (const [f, { y }] of spots.entries())
        expect(y + SIZE.height / 2).toBeCloseTo(-f * apart, 6);
    }
  });

  it('sums of parcels close together take turns in rows over their own parcel', () => {
    for (const [apart, rows] of [
      [45, 1],
      [30, 2],
      [15, 3],
    ] as const) {
      const all = parcels(apart);
      const spots = placeChips(all, sizesOf(all), flat);
      expect(new Set(spots.map(({ y }) => y)).size, `${apart} px apart`).toBe(rows);
      expect(pairsOnEachOther(boxes(spots, sizesOf(all)))).toEqual([]);
      for (const [i, { x }] of spots.entries())
        expect(x + SIZE.width / 2).toBeCloseTo(i * apart, 6);
    }
  });

  it('a parcel on its way to a door does not move the sums of the others', () => {
    const [first, second, third] = parcels(45) as [CityLabel, CityLabel, CityLabel];
    const flying = { ...second, x: 20, y: 60 };
    const spots = placeChips([first, flying, third], [SIZE, SIZE, SIZE], flat);
    expect(spots[0]?.y).toBe(-SIZE.height);
    expect(spots[2]?.y).toBe(-SIZE.height);
  });
});

/** Rooms the cards leave on a small phone, a phone held sideways, a small iPad and a laptop. */
const ROOMS: Record<string, FreeArea> = {
  '360x640 with every hint open': {
    ...{ width: 360, height: 640 },
    ...{ coverTop: 124, coverLeft: 0, coverRight: 0, coverBottom: 370 },
  },
  '667x331': {
    ...{ width: 667, height: 331 },
    ...{ coverTop: 136, coverLeft: 0, coverRight: 399, coverBottom: 0 },
  },
  '926x378 beside the progress card': {
    ...{ width: 926, height: 378 },
    ...{ coverTop: 150, coverLeft: 188, coverRight: 518, coverBottom: 0 },
  },
  '1024x768': {
    ...{ width: 1024, height: 768 },
    ...{ coverTop: 98, coverLeft: 0, coverRight: 0, coverBottom: 330 },
  },
  '1280x720': {
    ...{ width: 1280, height: 720 },
    ...{ coverTop: 74, coverLeft: 0, coverRight: 0, coverBottom: 250 },
  },
};
/** About as .city-chip draws them, never smaller: phones get a smaller size. */
const chipSize = (text: string, kind: CityLabel['kind'], phone: boolean): Size => {
  if (kind === 'floor') {
    const [font, padding, line] = phone ? [13, 6, 1.25] : [14, 8, 1.6];
    return { width: text.length * font * 0.65 + 2 * padding, height: font * line };
  }
  const [font, padding] = phone ? [14, 7] : [18, 10];
  return { width: text.length * font * 0.5 + 2 * padding, height: font * 1.6 + 4 };
};
const at = new Vector3();
const projectWith =
  (view: CityCamera, { width, height }: FreeArea) =>
  ({ x, y, z }: Pick<CityLabel, 'x' | 'y' | 'z'>): Spot => {
    at.set(x, y, z).project(view.camera);
    return { x: ((at.x + 1) / 2) * width, y: ((1 - at.y) / 2) * height };
  };

describe('every building and every row of parcels, in the smallest rooms', () => {
  for (const [name, area] of Object.entries(ROOMS)) {
    const phone = area.height <= 520 || area.width <= 700;
    const place = (view: CityCamera, labels: readonly CityLabel[]) => {
      const sizes = labels.map(({ text, kind }) => chipSize(text, kind, phone));
      return boxes(placeChips(labels, sizes, projectWith(view, area)), sizes);
    };
    const outside = ({ left, top, right, bottom }: Box): boolean =>
      left < (area.coverLeft ?? 0) ||
      top < area.coverTop ||
      right > area.width - area.coverRight ||
      bottom > area.height - area.coverBottom;

    it(`${name}: totals and parts of a floor lie beside each other, inside the room`, () => {
      const building = new CityBuildingView();
      const view = new CityCamera();
      for (let windows = 6; windows <= MAX_WINDOWS_PER_FLOOR; windows++)
        for (let floors = 1; floors <= MAX_FLOORS; floors++) {
          building.show(floors, windows);
          building.setBands({ first: 5, rest: windows - 5 });
          const totals = Array.from({ length: floors }, (_, f) => String(windows * (f + 1)));
          const [width, height] = [buildingWidth(windows), buildingHeight(floors)];
          const rest = windows - 5;
          const parts = [
            ['■ 5 cửa sổ', `● ${rest} cửa sổ`],
            ['■ 5 windows', `● ${rest} window${rest > 1 ? 's' : ''}`],
          ] as const;
          for (const [steps, bands] of [
            [totals, null] as const,
            ...parts.flatMap((both) => [[[], both] as const, [totals, both] as const]),
          ]) {
            view.setFrame(
              buildingFrame(width, height, { totals: steps.length > 0, bands: bands !== null }),
            );
            view.setArea(area);
            const placed = place(view, building.labels(steps, bands));
            const where = `${windows} x ${floors}, ${steps.length} totals, ${bands ?? 'no parts'}`;
            expect(pairsOnEachOther(placed), where).toEqual([]);
            expect(placed.filter(outside), where).toEqual([]);
          }
        }
    });

    it(`${name}: the sums of three parcels lie beside each other, inside the room`, () => {
      const view = new CityCamera();
      view.setFrame(STREET_FRAME);
      view.setArea(area);
      const sums = parcelSlots(3).map((x) =>
        label({ kind: 'parcel', text: '10 × 9', x, y: 0.92, z: PARCEL_Z }),
      );
      const placed = place(view, sums);
      expect(pairsOnEachOther(placed)).toEqual([]);
      expect(placed.filter(outside)).toEqual([]);
    });
  }
});
