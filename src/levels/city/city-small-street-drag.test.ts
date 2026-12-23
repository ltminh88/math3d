// On the smallest screens, and zoomed out, the doors are nearer to the parcel than a finger may
// slip. A child who drags the parcel to a door there means that door all the same. The sum of the
// parcel hangs right beside a door, though, and a tap that slips on it must not answer.
import { Scene, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { InteractionController } from '../../core/input/interaction-controller';
import type { InteractionEvent } from '../../core/input/interaction-types';
import {
  clientToNdc,
  type PointerEventInfo,
  type PointerInput,
} from '../../core/input/pointer-input';
import { TypedEmitter } from '../../core/input/typed-emitter';
import { mulberry32 } from '../../learning/seeded-rng';
import { CityCamera, type FreeArea, STREET_FRAME } from './city-camera';
import { placeChips } from './city-chip-places';
import { buildCityDiorama } from './city-diorama-builder';
import { HOUSE_X, houseZoneCenter, REVERSE_HOUSE } from './city-layout';
import { cityPictureFinder } from './city-picture-finder';
import { planCityRounds, REVERSE_BOX } from './city-round-flow';
import {
  CityStreetView,
  houseIndexOf,
  houseZoneId,
  parcelId,
  parcelIndexOf,
} from './city-street-view';

/** What the cards leave with a hint and a remark open. */
const UPRIGHT = { width: 375, height: 553, coverTop: 125, coverRight: 0, coverBottom: 323 };
const ON_ITS_SIDE = { width: 667, height: 331, coverTop: 127, coverRight: 399, coverBottom: 45 };
/** The screen, and how far the child has zoomed out. */
const STREETS: [string, FreeArea, number][] = [
  ['an upright phone under browser bars', UPRIGHT, 1],
  ['a phone on its side, zoomed out once', ON_ITS_SIDE, 1.25],
  ['a phone on its side, zoomed out twice', ON_ITS_SIDE, 1.6],
];
const SLIP = 32;
/** Far enough to move the parcel, too short to be a drag to a door (CSS px). */
const SHORT_SLIPS = [11, 16, 21];
/** The chips with the house numbers and the sums on a phone. */
const CHIP = { house: { width: 44, height: 36 }, parcel: { width: 42, height: 26 } };
type At = { x: number; y: number };
const { root, houses } = buildCityDiorama(new Scene());
root.updateMatrixWorld(true);

const roundOf = (box: number) => {
  const [round] = planCityRounds({
    facts: ['mul:7x8'],
    boxOf: () => box,
    errorsOf: () => [],
    rng: mulberry32(7),
  });
  if (!round) throw new Error('no round');
  return round;
};
const ONE_PARCEL = roundOf(1);
const THREE_PARCELS = roundOf(REVERSE_BOX);

function play(screen: FreeArea, zoom: number, round = ONE_PARCEL) {
  const view = new CityCamera();
  view.setFrame(STREET_FRAME);
  view.setArea(screen);
  view.setZoomFactor(zoom);
  const onGlass = (x: number, y: number, z: number): At => {
    const p = new Vector3(x, y, z).project(view.camera);
    return { x: ((p.x + 1) / 2) * screen.width, y: ((1 - p.y) / 2) * screen.height };
  };
  const street = new CityStreetView(true);
  street.show(round);
  street.group.updateMatrixWorld(true);
  const pointer = new TypedEmitter<PointerEventInfo>();
  const interaction = new InteractionController(
    { events: pointer } as unknown as PointerInput,
    view.camera,
  );
  interaction.setPickables(street.pickables());
  interaction.setZones(street.zones());
  const labels = street.labels();
  const sizes = labels.map(({ kind }) => CHIP[kind as keyof typeof CHIP]);
  const spots = placeChips(labels, sizes, ({ x, y, z }) => onGlass(x, y, z));
  const chips = labels.map(({ id }, i) => {
    const [{ x, y }, { width, height }] = [spots[i] as At, sizes[i] as (typeof CHIP)['house']];
    const box = { left: x, right: x + width, top: y, bottom: y + height };
    return { dataset: { id }, getBoundingClientRect: () => box };
  });
  const boards = { children: chips } as unknown as HTMLElement;
  interaction.setPictureFinder(cityPictureFinder(boards, houses, view.camera));
  const events: InteractionEvent[] = [];
  interaction.events.on((event) => {
    events.push(event);
    // The parcel is where the finger is, as in the game.
    if (event.type === 'drag-move') {
      const door = event.zoneId === null ? null : houseZoneCenter(houseIndexOf(event.zoneId));
      street.dragTo(parcelIndexOf(event.itemId), door ?? event.position);
      street.update(1);
      street.group.updateMatrixWorld(true);
    } else if (event.type === 'drop') {
      street.returnHome(parcelIndexOf(event.itemId));
      street.update(1);
      street.group.updateMatrixWorld(true);
    }
  });
  const send = (phase: PointerEventInfo['phase'], { x, y }: At) => {
    const ndc = clientToNdc(x, y, { left: 0, top: 0, ...screen });
    pointer.emit({ phase, pointerId: 1, pointerType: 'touch', clientX: x, clientY: y, ndc });
  };
  /** Finger down, to `to` in small steps, up; the houses shown as its goal, and the drop. */
  const drag = (from: At, to: At) => {
    send('down', from);
    for (let step = 1; step <= 8; step++)
      send('move', {
        x: from.x + ((to.x - from.x) * step) / 8,
        y: from.y + ((to.y - from.y) * step) / 8,
      });
    send('up', to);
    const told = events.splice(0);
    const last = told.flatMap((e) => (e.type === 'drag-move' ? [e.zoneId] : [])).at(-1);
    const drop = told.find((e) => e.type === 'drop');
    return { goal: last, on: drop?.type === 'drop' ? drop.zoneId : 'no drop' };
  };
  const parcelAt = (i: number): At => {
    const at = street.parcelAt(i);
    if (!at) throw new Error(`no parcel ${i}`);
    return onGlass(at.x, 0.32, at.z);
  };
  const doorOf = (house: number): At => {
    const { x, z } = houseZoneCenter(house);
    return onGlass(x, 0, z);
  };
  /** Points all over the sum of parcel `i`. */
  const sumOf = (i: number): At[] => {
    const box = chips.find(({ dataset }) => dataset.id === parcelId(i))?.getBoundingClientRect();
    if (!box) throw new Error(`no sum ${i}`);
    const points: At[] = [];
    for (let x = box.left + 1; x < box.right; x += 5)
      for (let y = box.top + 1; y < box.bottom; y += 6) points.push({ x, y });
    return points;
  };
  return { drag, parcelAt, doorOf, onGlass, sumOf };
}

const between = (a: At, b: At, share: number): At => ({
  x: a.x + (b.x - a.x) * share,
  y: a.y + (b.y - a.y) * share,
});

/** Slips of these lengths, in any direction from any point of a parcel's sum, that answer. */
function slipsThatAnswer(screen: FreeArea, zoom: number, lengths: number[]): string[] {
  const answered = new Set<string>();
  for (const round of [ONE_PARCEL, THREE_PARCELS]) {
    const { drag, sumOf } = play(screen, zoom, round);
    for (const i of round.parcels.keys())
      for (const { x, y } of sumOf(i))
        for (const far of lengths)
          for (let turn = 0; turn < 24; turn++) {
            const angle = (turn / 24) * 2 * Math.PI;
            const to = { x: x + far * Math.cos(angle), y: y + far * Math.sin(angle) };
            if (drag({ x, y }, to).on !== null)
              answered.add(`${round.kind} ${parcelId(i)}: ${far} px`);
          }
  }
  return [...answered];
}

describe.each(STREETS)('a small street on %s', (_name, screen, zoom) => {
  it('has doors nearer than a finger may slip', () => {
    const { parcelAt, doorOf } = play(screen, zoom);
    const [parcel, door] = [parcelAt(0), doorOf(1)];
    expect(Math.hypot(parcel.x - door.x, parcel.y - door.y)).toBeLessThan(SLIP);
  });

  it('the parcel dragged to a door, a wall or a roof goes to that house', () => {
    for (const house of HOUSE_X.keys()) {
      const { drag, parcelAt, doorOf, onGlass } = play(screen, zoom);
      const x = HOUSE_X[house] ?? 0;
      for (const at of [doorOf(house), onGlass(x, 1.27, -0.32), onGlass(x, 2.9, -0.8)])
        expect(drag(parcelAt(0), at)).toEqual({ goal: houseZoneId(house), on: houseZoneId(house) });
    }
  });

  it('each of three parcels reaches the house', () => {
    for (const i of THREE_PARCELS.parcels.keys()) {
      const { drag, parcelAt, doorOf } = play(screen, zoom, THREE_PARCELS);
      expect(drag(parcelAt(i), doorOf(REVERSE_HOUSE)).on, parcelId(i)).toBe(
        houseZoneId(REVERSE_HOUSE),
      );
    }
  });

  it('a tap that slips on the sum of a parcel answers nothing', () => {
    expect(slipsThatAnswer(screen, zoom, SHORT_SLIPS)).toEqual([]);
  });

  it('a finger that slips part of the way, or another way, answers nothing', () => {
    const { drag, parcelAt, doorOf } = play(screen, zoom);
    const from = parcelAt(0);
    for (const house of [1, 2])
      expect(drag(from, between(from, doorOf(house), 0.7)).on, `to house ${house}`).toBeNull();
    const door = doorOf(1);
    const across = { x: from.x + (door.y - from.y), y: from.y - (door.x - from.x) };
    expect(drag(from, across).on).toBeNull();
  });
});

describe('a slip on the sum of a parcel', () => {
  it('as far as a short drag is no way to a door the sum hangs beside', () => {
    expect(slipsThatAnswer(ON_ITS_SIDE, 1, [24, 28])).toEqual([]);
  });

  it('is no drag where a door is nearer than any drag is long', () => {
    expect(slipsThatAnswer(UPRIGHT, 1.6, SHORT_SLIPS)).toEqual([]);
  });
});
