// On the smallest screens, and zoomed out, the doors are nearer to the parcel than a finger may
// slip. A child who drags the parcel to a door there means that door all the same.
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
import { buildCityDiorama } from './city-diorama-builder';
import { HOUSE_X, houseZoneCenter, REVERSE_HOUSE } from './city-layout';
import { cityPictureFinder } from './city-picture-finder';
import { planCityRounds, REVERSE_BOX } from './city-round-flow';
import { CityStreetView, houseZoneId, parcelId } from './city-street-view';

/** What the cards leave with a hint and a remark open, and how far the child has zoomed out. */
const STREETS: [string, FreeArea, number][] = [
  [
    'an upright phone under browser bars',
    { width: 375, height: 553, coverTop: 125, coverRight: 0, coverBottom: 323 },
    1,
  ],
  [
    'a phone on its side, zoomed out once',
    { width: 667, height: 331, coverTop: 127, coverRight: 399, coverBottom: 45 },
    1.25,
  ],
  [
    'a phone on its side, zoomed out twice',
    { width: 667, height: 331, coverTop: 127, coverRight: 399, coverBottom: 45 },
    1.6,
  ],
];
const SLIP = 32;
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
  const noBoards = { children: [] } as unknown as HTMLElement;
  interaction.setPictureFinder(cityPictureFinder(noBoards, houses, view.camera));
  const events: InteractionEvent[] = [];
  interaction.events.on((event) => events.push(event));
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
  return { drag, parcelAt, doorOf, onGlass };
}

const between = (a: At, b: At, share: number): At => ({
  x: a.x + (b.x - a.x) * share,
  y: a.y + (b.y - a.y) * share,
});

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
